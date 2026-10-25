import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

import { findRunContainer } from "../docker/findRunContainer.ts";
import { listRunContainers } from "../docker/listRunContainers.ts";
import { removeRunContainer } from "../docker/removeRunContainer.ts";
import { runDockerExpectingSuccess } from "../docker/runDocker.ts";
import { collectFolderSecrets } from "../egress/collectFolderSecrets.ts";
import type { EgressController, EgressGrant } from "../egress/EgressController.ts";
import { runProcess } from "../process/runProcess.ts";
import { EGRESS_CA_CONTAINER_PATH, SYSTEM_CA_BUNDLES, WORKSPACE_MOUNT_PATH } from "../sandbox.constants.ts";
import { composeEffectiveDevcontainer } from "./composeEffectiveDevcontainer.ts";
import type { EnvironmentDriver, PrepareEnvironmentInput } from "./EnvironmentDriver.ts";
import { startDevcontainer } from "./startDevcontainer.ts";

export type DockerDriverOptions = {
  readonly runsDirectory: string;
  readonly devcontainerCommand: string;
  readonly egressController: EgressController;
};

// Each run's container is found by its work-os.run label on every call, so a runner restart loses nothing; the
// server sweeps away the containers of ended runs when the runner connects and every ten minutes (D79).
export const createDockerDriver = (options: DockerDriverOptions): EnvironmentDriver => {
  return {
    prepare: async (input) => {
      const containerId = await prepareContainer(options, input);
      if (containerId instanceof WorkOsError) return containerId;

      return WORKSPACE_MOUNT_PATH;
    },
    exec: async (input) => {
      const containerId = await findRunContainer(input.runId);
      if (containerId instanceof WorkOsError) return containerId;

      const dockerArguments = ["exec", "--interactive", "--workdir", input.cwd ?? WORKSPACE_MOUNT_PATH, containerId, "bash", "-c", input.command];
      return runProcess({ command: "docker", arguments: dockerArguments, timeoutSeconds: input.timeoutSeconds, onOutput: input.onOutput, stdin: input.stdin });
    },
    // Stopped containers too (D79): one that exited on its own would otherwise stay on the machine for good.
    stop: async (runId) => {
      const containers = await listRunContainers(runId);
      if (containers instanceof WorkOsError) return containers;

      const removed = await Promise.all(containers.map(async (container) => removeRunContainer(options.egressController, container)));
      return removed.find((outcome) => outcome instanceof WorkOsError);
    },
    sweep: async (activeRunIds) => {
      const containers = await listRunContainers();
      if (containers instanceof WorkOsError) return containers;

      const active = new Set(activeRunIds);
      const orphans = containers.filter((container) => !active.has(container.runId));
      await Promise.all(orphans.map(async (container) => removeRunContainer(options.egressController, container)));
      return [...new Set(orphans.map((container) => container.runId))];
    },
  };
};

const prepareContainer = async (options: DockerDriverOptions, input: PrepareEnvironmentInput): Promise<string | WorkOsError> => {
  const ready = await options.egressController.ensureReady();
  if (ready instanceof WorkOsError) return ready;

  const protection = await prepareProtection(options, input);
  if (protection instanceof WorkOsError) return protection;
  const configPath = await writeEffectiveConfig(options.runsDirectory, input, protection.caCertificatePath);
  if (configPath instanceof WorkOsError) return configPath;

  const containerId = await startDevcontainer({ devcontainerCommand: options.devcontainerCommand, projectPath: input.projectPath, configPath, runId: input.runId });
  if (containerId instanceof WorkOsError) return containerId;

  const trusted = await trustGatewayCertificate(containerId, protection.caCertificatePath);
  if (trusted instanceof WorkOsError) return trusted;
  const allowed = await options.egressController.allow({ runId: input.runId, containerId, hosts: input.egress, secrets: protection.secrets });
  if (allowed instanceof WorkOsError) return allowed;
  return containerId;
};

type PreparedProtection = {
  readonly secrets: EgressGrant["secrets"];
  readonly caCertificatePath: string | null;
};

// D67: the server's connection hashes plus the folder's own secrets; D69: HTTPS is inspected only when the environment
// asks and the gateway can mint certificates, in which case the container is given the gateway's certificate.
const prepareProtection = async (options: DockerDriverOptions, input: PrepareEnvironmentInput): Promise<PreparedProtection | WorkOsError> => {
  const protection = input.secretProtection;
  if (protection === undefined) return { secrets: null, caCertificatePath: null };

  const folderSecrets = await collectFolderSecrets(input.projectPath, protection);
  const caCertificatePath = await provideCaCertificate(options, input, protection.inspectTls);
  if (caCertificatePath instanceof WorkOsError) return caCertificatePath;

  const secrets = { salt: protection.salt, secrets: [...protection.secrets, ...folderSecrets], inspectTls: caCertificatePath !== null };
  return { secrets, caCertificatePath };
};

const provideCaCertificate = async (options: DockerDriverOptions, input: PrepareEnvironmentInput, inspectTls: boolean): Promise<string | null | WorkOsError> => {
  if (!inspectTls) return null;
  const certificate = await options.egressController.readCaCertificate();
  if (certificate === null) return null;
  if (certificate instanceof WorkOsError) return certificate;

  return writeRunFile(options.runsDirectory, input.runId, "egress-ca.pem", certificate);
};

// Tools other than Node read the system bundle; appending as root covers Debian, Alpine and Red Hat images alike.
const trustGatewayCertificate = async (containerId: string, caCertificatePath: string | null): Promise<WorkOsError | undefined> => {
  if (caCertificatePath === null) return undefined;

  const appends = SYSTEM_CA_BUNDLES.map((bundle) => `[ -f ${bundle} ] && cat ${EGRESS_CA_CONTAINER_PATH} >> ${bundle}`);
  const appended = await runDockerExpectingSuccess(["exec", "--user", "root", containerId, "sh", "-c", `${appends.join("; ")}; true`]);
  return appended instanceof WorkOsError ? appended : undefined;
};

const writeRunFile = async (runsDirectory: string, runId: RunId, fileName: string, content: string): Promise<string | WorkOsError> => {
  const runDirectory = join(runsDirectory, runId);
  const path = join(runDirectory, fileName);
  const written = await tryCatchAsync(async () => {
    await mkdir(runDirectory, { recursive: true });
    await writeFile(path, content);
  });
  return written instanceof WorkOsError ? written : path;
};

const writeEffectiveConfig = async (runsDirectory: string, input: PrepareEnvironmentInput, caCertificatePath: string | null): Promise<string | WorkOsError> => {
  const runDirectory = join(runsDirectory, input.runId);
  const configPath = join(runDirectory, "devcontainer.json");
  const effective = composeEffectiveDevcontainer({ devcontainer: input.devcontainer, projectPath: input.projectPath, runId: input.runId, workspaceId: input.workspaceId ?? null, caCertificatePath });
  const written = await tryCatchAsync(async () => {
    await mkdir(runDirectory, { recursive: true });
    await writeFile(configPath, JSON.stringify(effective, null, 2));
  });
  return written instanceof WorkOsError ? written : configPath;
};

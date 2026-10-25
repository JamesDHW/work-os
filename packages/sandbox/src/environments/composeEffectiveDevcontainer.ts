import type { JsonObject, JsonValue } from "@work-os/domain/json/Json";

import { EGRESS_CA_CONTAINER_PATH, EGRESS_GATEWAY_CONTAINER, EGRESS_NETWORK, EGRESS_PROXY_PORT, RUN_LABEL, WORKSPACE_LABEL, WORKSPACE_MOUNT_PATH } from "../sandbox.constants.ts";

export type EffectiveDevcontainerInput = {
  readonly devcontainer: JsonObject;
  readonly projectPath: string;
  readonly runId: string;
  /** Labelled on the container beside the run (D79); null from servers before phase 3. */
  readonly workspaceId: string | null;
  /** The gateway's certificate on this machine, mounted for HTTPS inspection; null when the gateway does not inspect. */
  readonly caCertificatePath: string | null;
};

export const composeEffectiveDevcontainer = (input: EffectiveDevcontainerInput): JsonObject => {
  const proxyUrl = `http://${EGRESS_GATEWAY_CONTAINER}:${EGRESS_PROXY_PORT}`;
  const userRunArgs = asStringList(input.devcontainer["runArgs"]);
  const userEnvironment = asObject(input.devcontainer["containerEnv"]);
  const userMounts = asStringList(input.devcontainer["mounts"]);
  const caMounts = input.caCertificatePath === null ? [] : [`source=${input.caCertificatePath},target=${EGRESS_CA_CONTAINER_PATH},type=bind,readonly`];
  const caEnvironment = input.caCertificatePath === null ? {} : { NODE_EXTRA_CA_CERTS: EGRESS_CA_CONTAINER_PATH, WORK_OS_EGRESS_CA: EGRESS_CA_CONTAINER_PATH };

  return {
    ...input.devcontainer,
    workspaceMount: `source=${input.projectPath},target=${WORKSPACE_MOUNT_PATH},type=bind`,
    workspaceFolder: WORKSPACE_MOUNT_PATH,
    ...(caMounts.length === 0 ? {} : { mounts: [...userMounts, ...caMounts] }),
    runArgs: [...userRunArgs.filter((argument) => !argument.startsWith("--network")), `--network=${EGRESS_NETWORK}`, `--label=${RUN_LABEL}=${input.runId}`, ...workspaceLabel(input.workspaceId)],
    containerEnv: {
      ...userEnvironment,
      HTTP_PROXY: proxyUrl,
      HTTPS_PROXY: proxyUrl,
      http_proxy: proxyUrl,
      https_proxy: proxyUrl,
      NO_PROXY: "localhost,127.0.0.1",
      ...caEnvironment,
    },
  };
};

const workspaceLabel = (workspaceId: string | null): readonly string[] => (workspaceId === null ? [] : [`--label=${WORKSPACE_LABEL}=${workspaceId}`]);

const asStringList = (value: JsonValue | undefined): readonly string[] => {
  if (!Array.isArray(value)) return [];

  return value.filter((entry): entry is string => typeof entry === "string");
};

const asObject = (value: JsonValue | undefined): JsonObject => (isJsonObject(value) ? value : {});

const isJsonObject = (value: JsonValue | undefined): value is JsonObject => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

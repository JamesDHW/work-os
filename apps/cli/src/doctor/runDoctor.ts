import { WorkOsError } from "@work-os/shared/WorkOsError";

import { DOCTOR_MARKS } from "../cli.constants.ts";
import type { ServerSession } from "../server/openServerSession.ts";
import { writeLine } from "../writeLine.ts";
import { checkConnections, checkPackages } from "./checkWorkspace.ts";
import { checkDocker, checkEgressImage, checkSecretMasking } from "./checkDocker.ts";
import { checkNetworkRules } from "./checkNetworkRules.ts";
import { checkRunContainers } from "./checkRunContainers.ts";
import { checkNodeVersion } from "./checkNodeVersion.ts";
import { checkSpeech } from "./checkSpeech.ts";
import { checkRunnerPairing } from "./checkRunnerPairing.ts";
import { checkServer } from "./checkServer.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";

export type DoctorInput = {
  readonly nodeVersion: string;
  readonly serverUrl: string;
  readonly runnerDataDirectory: string;
  readonly profile: string;
  /** Signs the CLI in to check the workspace's connections and packages. */
  readonly openSession: () => Promise<ServerSession | WorkOsError>;
};

export const formatDoctorCheck = (check: DoctorCheck): string => `${DOCTOR_MARKS[check.status]} ${check.name}: ${check.detail}`;

const checkWorkspace = async (input: DoctorInput, server: DoctorCheck): Promise<readonly DoctorCheck[]> => {
  if (server.status !== "ok") return [];
  const session = await input.openSession();
  if (session instanceof WorkOsError) return [{ name: "Workspace", status: "warn", detail: `not checked: ${session.message}` }];

  const [connections, packages, network, speech] = await Promise.all([checkConnections(session), checkPackages(session), checkNetworkRules(session), checkSpeech(session)]);
  return [...connections, ...packages, ...network, speech];
};

// Prints one line per check and reports whether every check passed or only warned.
export const runDoctor = async (input: DoctorInput): Promise<boolean> => {
  writeLine(`Profile ${input.profile}`);
  const server = await checkServer(input.serverUrl);
  const checks = [
    checkNodeVersion(input.nodeVersion),
    await checkDocker(),
    await checkEgressImage(),
    await checkSecretMasking(),
    await checkRunContainers(),
    await checkRunnerPairing(input.runnerDataDirectory),
    server,
    ...(await checkWorkspace(input, server)),
  ];
  for (const check of checks) {
    writeLine(formatDoctorCheck(check));
  }
  return checks.every((check) => check.status !== "fail");
};

import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ServerSession } from "../server/openServerSession.ts";
import { toResult } from "../work/toResult.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";

type PolicyTestResult = { readonly host: string; readonly expect: "allow" | "block"; readonly isPassing: boolean };

export type EnvironmentRules = {
  readonly id: string;
  readonly unknownGroups: readonly string[];
  readonly testResults: readonly PolicyTestResult[];
};

const describeFailure = (result: PolicyTestResult): string => `${result.host} must be ${result.expect === "allow" ? "allowed" : "blocked"}`;

/** D77: one line per environment with rules to check: its policy tests pass, and every group it names exists. */
export const describeNetworkRules = (environment: EnvironmentRules): DoctorCheck | undefined => {
  const name = `Network rules ${environment.id}`;
  if (environment.unknownGroups.length > 0) return { name, status: "fail", detail: `no such group: ${environment.unknownGroups.join(", ")}` };
  if (environment.testResults.length === 0) return undefined;

  const failing = environment.testResults.filter((result) => !result.isPassing);
  if (failing.length > 0) return { name, status: "fail", detail: failing.map(describeFailure).join("; ") };
  return { name, status: "ok", detail: `${String(environment.testResults.length)} policy tests pass` };
};

export const checkNetworkRules = async (session: ServerSession): Promise<readonly DoctorCheck[]> => {
  const environments = toResult(await session.client.GET("/api/w/{workspaceId}/environments", { params: { path: { workspaceId: session.workspaceId } } }));
  if (environments instanceof WorkOsError) return [{ name: "Network rules", status: "fail", detail: environments.message }];

  return environments.flatMap((environment) => {
    const check = describeNetworkRules(environment);
    return check === undefined ? [] : [check];
  });
};

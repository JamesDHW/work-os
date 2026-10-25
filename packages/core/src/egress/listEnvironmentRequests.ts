import type { EnvironmentId, RunId, StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Observation } from "@work-os/domain/observations/Observation";
import type { Run } from "@work-os/domain/runs/Run";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ObservationStore } from "../observations/ObservationStore.ts";
import type { RunStore } from "../runs/RunStore.ts";
import { REQUEST_LOG_OBSERVATIONS } from "./egress.constants.ts";

export type EnvironmentRequest = {
  readonly host: string;
  readonly outcome: "blocked" | "masked";
  readonly count: number;
  readonly lastAt: string;
  readonly lastRunId: RunId;
  readonly standardId: StandardId | null;
};

type ListEnvironmentRequestsDependencies = {
  readonly observationStore: Pick<ObservationStore, "listObservations">;
  readonly runStore: Pick<RunStore, "listRuns">;
};

export type ListEnvironmentRequests = (workspaceId: WorkspaceId, environmentId: EnvironmentId) => Promise<readonly EnvironmentRequest[] | WorkOsError>;

/**
 * D77: an environment's request log, from the blocks and masks the gateway reported for its runs (observations), so a
 * rule can be written from a real request. The gateway does not report allowed requests, so they are not listed.
 */
export const createListEnvironmentRequests = (dependencies: ListEnvironmentRequestsDependencies): ListEnvironmentRequests => {
  return async (workspaceId, environmentId) => {
    const [observations, runs] = await Promise.all([
      dependencies.observationStore.listObservations(workspaceId, { limit: REQUEST_LOG_OBSERVATIONS }),
      dependencies.runStore.listRuns(workspaceId, {}),
    ]);
    if (observations instanceof WorkOsError) return observations;
    if (runs instanceof WorkOsError) return runs;

    const runsInEnvironment = new Map(runs.filter((run) => run.spec.environment.id === environmentId).map((run) => [run.id, run] as const));
    const entries = observations.flatMap((observation) => toEntry(observation, runsInEnvironment));
    return groupEntries(entries);
  };
};

type RequestEntry = Omit<EnvironmentRequest, "count">;

const toEntry = (observation: Observation, runs: ReadonlyMap<RunId, Run>): readonly RequestEntry[] => {
  const run = observation.runId === null ? undefined : runs.get(observation.runId);
  const host = observation.detail["host"];
  const outcome = observation.kind === "egressBlocked" ? "blocked" : "masked";
  if (!isEgressRequest(observation)) return [];
  if (typeof host !== "string") return [];
  if (run === undefined) return [];

  return [{ host, outcome, lastAt: observation.createdAt, lastRunId: run.id, standardId: run.standardId }];
};

const isEgressRequest = (observation: Observation): boolean => observation.kind === "egressBlocked" || observation.kind === "egressMasked";

// Observations come newest first, so the first entry of each host and outcome is its latest.
const groupEntries = (entries: readonly RequestEntry[]): readonly EnvironmentRequest[] => {
  const keys = [...new Set(entries.map((entry) => `${entry.outcome} ${entry.host}`))];
  return keys.flatMap((key) => {
    const matching = entries.filter((entry) => `${entry.outcome} ${entry.host}` === key);
    const latest = matching[0];
    return latest === undefined ? [] : [{ ...latest, count: matching.length }];
  });
};

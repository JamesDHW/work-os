import type { StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Observation } from "@work-os/domain/observations/Observation";
import { CORRECTION_KINDS } from "@work-os/domain/observations/observations.constants";
import type { Run } from "@work-os/domain/runs/Run";
import type { StandardChange } from "@work-os/domain/standards/StandardChange";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ObservationStore } from "../observations/ObservationStore.ts";
import type { RunStore } from "../runs/RunStore.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import { DAY_MILLISECONDS, INSIGHT_OBSERVATION_LIMIT, INSIGHT_WINDOW_DAYS, RECENT_RUN_COUNT } from "./insight.constants.ts";

/** Runs in a window, and how often the person had to step in during them. */
export type CorrectionWindow = {
  readonly runCount: number;
  readonly correctionCount: number;
  readonly byKind: Readonly<Record<string, number>>;
};

export type StandardInsight = {
  /** The standard's last saved version in this workspace, or null for a bundled one never changed here. */
  readonly lastChange: StandardChange | null;
  /** The 30 days before the last change, and everything since; null without a change. */
  readonly before: CorrectionWindow | null;
  readonly after: CorrectionWindow | null;
  /** The last ten runs, for raising its autonomy (D55). */
  readonly recent: CorrectionWindow & { readonly acceptedCount: number; readonly reviewedCount: number };
};

type ReadStandardInsightDependencies = {
  readonly workspacePackages: Pick<WorkspacePackages, "readStandardHistory">;
  readonly runStore: Pick<RunStore, "listRuns">;
  readonly observationStore: Pick<ObservationStore, "listObservations">;
  readonly clock: SystemClock;
};

export type ReadStandardInsight = (workspaceId: WorkspaceId, standardId: StandardId) => Promise<StandardInsight | WorkOsError>;

const isCorrection = (observation: Observation): boolean => CORRECTION_KINDS.includes(observation.kind);

const toWindow = (runs: readonly Run[], observations: readonly Observation[]): CorrectionWindow => {
  const runIds = new Set(runs.map((run) => run.id));
  const corrections = observations.filter((observation) => isCorrection(observation) && observation.runId !== null && runIds.has(observation.runId));
  const byKind = Object.fromEntries([...Map.groupBy(corrections, (observation) => observation.kind)].map(([kind, entries]) => [kind, entries.length]));
  return { runCount: runs.length, correctionCount: corrections.length, byKind };
};

const isAccepted = (run: Run): boolean => run.state.status === "completed" && run.state.outcome === "accepted";

const isReviewed = (run: Run): boolean => run.state.status === "completed" && run.state.outcome !== "unreviewed";

/** How a standard has done since its last change against the month before it, and over its last runs (phase 2 §6). */
export const createReadStandardInsight = (dependencies: ReadStandardInsightDependencies): ReadStandardInsight => {
  return async (workspaceId, standardId) => {
    const [history, allRuns, observations] = await Promise.all([
      dependencies.workspacePackages.readStandardHistory(workspaceId, standardId, 1),
      dependencies.runStore.listRuns(workspaceId, {}),
      dependencies.observationStore.listObservations(workspaceId, { standardId, limit: INSIGHT_OBSERVATION_LIMIT }),
    ]);
    if (allRuns instanceof WorkOsError) return allRuns;
    if (observations instanceof WorkOsError) return observations;

    const runs = allRuns.filter((run) => run.standardId === standardId).toSorted((left, right) => right.createdAt.localeCompare(left.createdAt));
    const recentRuns = runs.slice(0, RECENT_RUN_COUNT);
    const recent = { ...toWindow(recentRuns, observations), acceptedCount: recentRuns.filter(isAccepted).length, reviewedCount: recentRuns.filter(isReviewed).length };
    const lastChange = history instanceof WorkOsError ? null : (history[0] ?? null);
    if (lastChange === null) return { lastChange, before: null, after: null, recent };

    const changedAt = Date.parse(lastChange.savedAt);
    const windowStart = changedAt - INSIGHT_WINDOW_DAYS * DAY_MILLISECONDS;
    const before = runs.filter((run) => Date.parse(run.createdAt) < changedAt && Date.parse(run.createdAt) >= windowStart);
    const after = runs.filter((run) => Date.parse(run.createdAt) >= changedAt);
    return { lastChange, before: toWindow(before, observations), after: toWindow(after, observations), recent };
  };
};

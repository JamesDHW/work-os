import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ObservationStore } from "../observations/ObservationStore.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import { DAY_MILLISECONDS, INSIGHT_OBSERVATION_LIMIT, INSIGHT_WINDOW_DAYS } from "./insight.constants.ts";

export type StandardSignals = {
  readonly standardId: string;
  readonly observationCount: number;
};

type ListStandardSignalsDependencies = {
  readonly observationStore: Pick<ObservationStore, "listObservations">;
  readonly clock: SystemClock;
};

export type ListStandardSignals = (workspaceId: WorkspaceId) => Promise<readonly StandardSignals[] | WorkOsError>;

/** Observations per standard in the last 30 days: the Standards page's Signals column. */
export const createListStandardSignals = (dependencies: ListStandardSignalsDependencies): ListStandardSignals => {
  return async (workspaceId) => {
    const since = new Date(Date.parse(dependencies.clock.now()) - INSIGHT_WINDOW_DAYS * DAY_MILLISECONDS).toISOString();
    const observations = await dependencies.observationStore.listObservations(workspaceId, { since, limit: INSIGHT_OBSERVATION_LIMIT });
    if (observations instanceof WorkOsError) return observations;

    const byStandard = Map.groupBy(
      observations.filter((observation) => observation.standardId !== null),
      (observation) => observation.standardId ?? "",
    );
    return [...byStandard].map(([standardId, entries]) => ({ standardId, observationCount: entries.length }));
  };
};

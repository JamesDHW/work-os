import { toObservationId, type RunId, type StandardId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import type { ObservationKind, ObservationSource } from "@work-os/domain/observations/Observation";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunStore } from "../runs/RunStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { ObservationStore } from "./ObservationStore.ts";

export type RecordObservationInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId | null;
  /** Looked up from the run when omitted. */
  readonly standardId?: StandardId | null;
  readonly kind: ObservationKind;
  readonly detail: JsonObject;
  /** The run, when omitted (D57). */
  readonly source?: ObservationSource;
  readonly quote?: string | null;
};

type RecordObservationDependencies = {
  readonly observationStore: Pick<ObservationStore, "recordObservation">;
  readonly runStore: Pick<RunStore, "findRun">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
  readonly logger: Logger;
};

export type RecordObservation = (input: RecordObservationInput) => Promise<undefined>;

export const createRecordObservation = (dependencies: RecordObservationDependencies): RecordObservation => {
  return async (input) => {
    const recorded = await dependencies.observationStore.recordObservation({
      id: toObservationId(dependencies.randomSource.createId()),
      workspaceId: input.workspaceId,
      runId: input.runId,
      standardId: await resolveStandard(dependencies, input),
      kind: input.kind,
      detail: input.detail,
      source: input.source ?? sourceOf(input.runId),
      quote: input.quote ?? null,
      createdAt: dependencies.clock.now(),
    });
    if (recorded instanceof WorkOsError) {
      dependencies.logger.warn("Could not record an observation.", { message: recorded.message });
    }
    return undefined;
  };
};

const sourceOf = (runId: RunId | null): ObservationSource => (runId === null ? { kind: "unknown" } : { kind: "run", runId });

const resolveStandard = async (dependencies: RecordObservationDependencies, input: RecordObservationInput): Promise<StandardId | null> => {
  if (input.standardId !== undefined) return input.standardId;
  if (input.runId === null) return null;

  const run = await dependencies.runStore.findRun(input.runId);
  return run instanceof WorkOsError ? null : run.standardId;
};

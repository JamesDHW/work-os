import type { RunId, StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Observation, ObservationKind } from "@work-os/domain/observations/Observation";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type ObservationFilter = {
  readonly standardId?: StandardId | undefined;
  readonly runId?: RunId | undefined;
  /** Only observations at or after this time. */
  readonly since?: string | undefined;
  readonly limit: number;
};

export type ObservationStore = {
  readonly recordObservation: (observation: Observation) => Promise<Observation | WorkOsError>;
  readonly countObservations: (runId: RunId, kind: ObservationKind) => Promise<number | WorkOsError>;
  /** Newest first. */
  readonly listObservations: (workspaceId: WorkspaceId, filter: ObservationFilter) => Promise<readonly Observation[] | WorkOsError>;
};

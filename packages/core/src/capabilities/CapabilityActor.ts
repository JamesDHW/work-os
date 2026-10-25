import type { RunId, UserId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { RunTrigger } from "@work-os/domain/runs/RunTrigger";

/** Who a capability call acts for, and what started it; work-os's own capabilities pass both on to the runs they start. */
export type CapabilityActor = {
  readonly workspaceId: WorkspaceId;
  /** null when the run was started by a service account. */
  readonly userId: UserId | null;
  readonly trigger: RunTrigger;
  /** The run that made the call; null for the Home agent. */
  readonly runId: RunId | null;
};

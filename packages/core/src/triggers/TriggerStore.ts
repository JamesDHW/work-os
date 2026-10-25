import type { TriggerId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Trigger } from "@work-os/domain/triggers/Trigger";
import type { TriggerFiring } from "@work-os/domain/triggers/TriggerFiring";
import type { NotFoundError } from "@work-os/shared/NotFoundError";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

type ChangeableField = "name" | "standardId" | "projectId" | "autonomy" | "promptTemplate" | "when" | "isEnabled" | "lastFiredAt";

/** Fields left undefined keep their value. */
export type TriggerChange = { readonly [Field in ChangeableField]?: Trigger[Field] | undefined };

export type TriggerStats = {
  readonly triggerId: TriggerId;
  readonly firingCount: number;
};

export type TriggerStore = {
  readonly createTrigger: (trigger: Trigger) => Promise<Trigger | WorkOsError>;
  readonly findTrigger: (workspaceId: WorkspaceId, triggerId: TriggerId) => Promise<Trigger | NotFoundError | WorkOsError>;
  readonly listTriggers: (workspaceId: WorkspaceId) => Promise<readonly Trigger[] | WorkOsError>;
  /** Every enabled trigger in every workspace, for the scheduler. */
  readonly listEnabledTriggers: () => Promise<readonly Trigger[] | WorkOsError>;
  readonly updateTrigger: (workspaceId: WorkspaceId, triggerId: TriggerId, change: TriggerChange) => Promise<Trigger | NotFoundError | WorkOsError>;
  readonly deleteTrigger: (workspaceId: WorkspaceId, triggerId: TriggerId) => Promise<NotFoundError | WorkOsError | undefined>;
  readonly recordFiring: (firing: TriggerFiring) => Promise<TriggerFiring | WorkOsError>;
  readonly listFirings: (triggerId: TriggerId, limit: number) => Promise<readonly TriggerFiring[] | WorkOsError>;
  readonly listTriggerStats: (workspaceId: WorkspaceId) => Promise<readonly TriggerStats[] | WorkOsError>;
};

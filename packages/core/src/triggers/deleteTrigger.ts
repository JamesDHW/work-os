import type { TriggerId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { TriggerStore } from "./TriggerStore.ts";

type DeleteTriggerDependencies = {
  readonly triggerStore: Pick<TriggerStore, "deleteTrigger">;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type DeleteTrigger = (workspaceId: WorkspaceId, triggerId: TriggerId) => Promise<WorkOsError | undefined>;

export const createDeleteTrigger = (dependencies: DeleteTriggerDependencies): DeleteTrigger => {
  return async (workspaceId, triggerId) => {
    const deleted = await dependencies.triggerStore.deleteTrigger(workspaceId, triggerId);
    if (deleted instanceof WorkOsError) return deleted;

    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId });
    return undefined;
  };
};

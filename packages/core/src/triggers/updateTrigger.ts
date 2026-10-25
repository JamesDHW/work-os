import type { TriggerId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Trigger } from "@work-os/domain/triggers/Trigger";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { TriggerChange, TriggerStore } from "./TriggerStore.ts";
import type { ValidateTrigger } from "./validateTrigger.ts";

export type UpdateTriggerInput = {
  readonly workspaceId: WorkspaceId;
  readonly triggerId: TriggerId;
  readonly change: Omit<TriggerChange, "lastFiredAt">;
};

type UpdateTriggerDependencies = {
  readonly triggerStore: Pick<TriggerStore, "findTrigger" | "updateTrigger">;
  readonly validateTrigger: ValidateTrigger;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type UpdateTrigger = (input: UpdateTriggerInput) => Promise<Trigger | WorkOsError>;

const applyChange = (trigger: Trigger, change: UpdateTriggerInput["change"]): Trigger => ({
  ...trigger,
  name: change.name ?? trigger.name,
  standardId: change.standardId ?? trigger.standardId,
  projectId: change.projectId ?? trigger.projectId,
  autonomy: change.autonomy ?? trigger.autonomy,
  promptTemplate: change.promptTemplate ?? trigger.promptTemplate,
  when: change.when ?? trigger.when,
  isEnabled: change.isEnabled ?? trigger.isEnabled,
});

export const createUpdateTrigger = (dependencies: UpdateTriggerDependencies): UpdateTrigger => {
  return async (input) => {
    const current = await dependencies.triggerStore.findTrigger(input.workspaceId, input.triggerId);
    if (current instanceof WorkOsError) return current;

    const problem = await dependencies.validateTrigger(applyChange(current, input.change));
    if (problem instanceof WorkOsError) return problem;

    const updated = await dependencies.triggerStore.updateTrigger(input.workspaceId, input.triggerId, input.change);
    if (updated instanceof WorkOsError) return updated;

    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId: input.workspaceId });
    return updated;
  };
};

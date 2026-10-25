import { toTriggerId, type ProjectId, type StandardId, type UserId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Autonomy } from "@work-os/domain/standards/Autonomy";
import type { Trigger, TriggerWhen } from "@work-os/domain/triggers/Trigger";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { TriggerStore } from "./TriggerStore.ts";
import type { ValidateTrigger } from "./validateTrigger.ts";

export type CreateTriggerInput = {
  readonly workspaceId: WorkspaceId;
  readonly userId: UserId;
  readonly name: string;
  readonly standardId: StandardId;
  readonly projectId: ProjectId;
  readonly autonomy: Autonomy;
  readonly promptTemplate: string;
  readonly when: TriggerWhen;
  readonly isEnabled: boolean;
};

type CreateTriggerDependencies = {
  readonly triggerStore: Pick<TriggerStore, "createTrigger">;
  readonly validateTrigger: ValidateTrigger;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
};

export type CreateTrigger = (input: CreateTriggerInput) => Promise<Trigger | WorkOsError>;

export const createCreateTrigger = (dependencies: CreateTriggerDependencies): CreateTrigger => {
  return async (input) => {
    const { userId, ...fields } = input;
    const trigger: Trigger = {
      ...fields,
      id: toTriggerId(dependencies.randomSource.createId()),
      createdBy: userId,
      createdAt: dependencies.clock.now(),
      lastFiredAt: null,
    };
    const problem = await dependencies.validateTrigger(trigger);
    if (problem instanceof WorkOsError) return problem;

    const created = await dependencies.triggerStore.createTrigger(trigger);
    if (created instanceof WorkOsError) return created;

    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId: input.workspaceId });
    return created;
  };
};

import { closeReasonForRun } from "@work-os/domain/inbox/closeReasonForRun";
import { applyRunEvent } from "@work-os/domain/runs/applyRunEvent";
import type { Run } from "@work-os/domain/runs/Run";
import type { RunEvent } from "@work-os/domain/runs/RunEvent";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { CloseRunItems } from "../inbox/closeRunItems.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { RunChange, RunStore } from "./RunStore.ts";

export type RunTransition = {
  readonly run: Run;
  readonly event: RunEvent;
  readonly change?: Omit<RunChange, "state" | "updatedAt">;
};

type TransitionRunDependencies = {
  readonly runStore: Pick<RunStore, "updateRun">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly clock: SystemClock;
  readonly closeRunItems: CloseRunItems;
};

export type TransitionRun = (transition: RunTransition) => Promise<Run | WorkOsError>;

export const createTransitionRun = (dependencies: TransitionRunDependencies): TransitionRun => {
  return async (transition) => {
    const state = applyRunEvent(transition.run.state, transition.event);
    if (state instanceof WorkOsError) return state;

    const updated = await dependencies.runStore.updateRun(transition.run.id, {
      ...transition.change,
      state,
      updatedAt: dependencies.clock.now(),
    });
    if (updated instanceof WorkOsError) return updated;

    dependencies.eventBus.publish({ kind: "runUpdated", workspaceId: updated.workspaceId, runId: updated.id });
    const closed = await closeItemsOfEndedRun(dependencies, updated);
    if (closed instanceof WorkOsError) return closed;

    return updated;
  };
};

// When a run leaves the active states nothing will answer its items any more (D72).
const closeItemsOfEndedRun = async (dependencies: TransitionRunDependencies, run: Run): Promise<WorkOsError | undefined> => {
  const reason = closeReasonForRun(run.state);
  if (reason === null) return undefined;

  return dependencies.closeRunItems({ workspaceId: run.workspaceId, runId: run.id, reason });
};

import type { TriggerId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { matchesEventWhen } from "@work-os/domain/triggers/matchesSignal";
import type { TriggerFiring } from "@work-os/domain/triggers/TriggerFiring";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SystemClock } from "../system/SystemClock.ts";
import type { FireTrigger } from "./fireTrigger.ts";
import type { SignalStore } from "./SignalStore.ts";
import type { TriggerStore } from "./TriggerStore.ts";

type FireTriggerNowDependencies = {
  readonly triggerStore: Pick<TriggerStore, "findTrigger">;
  readonly signalStore: Pick<SignalStore, "listSignals">;
  readonly fireTrigger: FireTrigger;
  readonly clock: SystemClock;
};

export type FireTriggerNow = (workspaceId: WorkspaceId, triggerId: TriggerId) => Promise<TriggerFiring | WorkOsError>;

/** "Fire now", for trying a trigger out: an event trigger uses the last signal it would have matched. */
export const createFireTriggerNow = (dependencies: FireTriggerNowDependencies): FireTriggerNow => {
  return async (workspaceId, triggerId) => {
    const trigger = await dependencies.triggerStore.findTrigger(workspaceId, triggerId);
    if (trigger instanceof WorkOsError) return trigger;

    const { when } = trigger;
    if (when.kind === "schedule") return dependencies.fireTrigger({ trigger, signal: null, firedAt: dependencies.clock.now() });

    const signals = await dependencies.signalStore.listSignals(workspaceId, { source: when.source, limit: 50 });
    if (signals instanceof WorkOsError) return signals;
    const lastSignal = signals.find((signal) => matchesEventWhen(when, signal)) ?? null;
    return dependencies.fireTrigger({ trigger, signal: lastSignal, firedAt: dependencies.clock.now() });
  };
};

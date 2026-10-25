import type { Trigger } from "@work-os/domain/triggers/Trigger";
import type { TriggerFiring } from "@work-os/domain/triggers/TriggerFiring";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { Logger } from "../system/Logger.ts";
import { computeNextFireTimes } from "./computeNextFireTimes.ts";
import type { FireTrigger } from "./fireTrigger.ts";
import type { TriggerStore } from "./TriggerStore.ts";

type EvaluateSchedulesDependencies = {
  readonly triggerStore: Pick<TriggerStore, "listEnabledTriggers">;
  readonly fireTrigger: FireTrigger;
  readonly logger: Logger;
};

export type EvaluateSchedules = (now: string) => Promise<readonly TriggerFiring[] | WorkOsError>;

// A schedule fires once when its next time after the last firing (or its creation) has passed. Times missed while the
// server was down collapse into one firing rather than a burst.
export const createEvaluateSchedules = (dependencies: EvaluateSchedulesDependencies): EvaluateSchedules => {
  return async (now) => {
    const triggers = await dependencies.triggerStore.listEnabledTriggers();
    if (triggers instanceof WorkOsError) return triggers;

    const due = triggers.filter((trigger) => isDue(trigger, now));
    const firings = await Promise.all(due.map((trigger) => dependencies.fireTrigger({ trigger, signal: null, firedAt: now })));
    for (const failure of firings.filter((firing) => firing instanceof WorkOsError)) {
      dependencies.logger.warn("A scheduled trigger could not fire.", { message: failure.message });
    }
    return firings.filter((firing): firing is TriggerFiring => !(firing instanceof WorkOsError));
  };
};

const isDue = (trigger: Trigger, now: string): boolean => {
  if (trigger.when.kind !== "schedule") return false;

  const nextTimes = computeNextFireTimes(trigger.when.cron, trigger.lastFiredAt ?? trigger.createdAt, 1);
  if (nextTimes instanceof WorkOsError) return false;

  const [nextTime] = nextTimes;
  return nextTime !== undefined && nextTime <= now;
};

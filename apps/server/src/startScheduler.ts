import type { Logger } from "@work-os/core/system/Logger";
import type { SystemClock } from "@work-os/core/system/SystemClock";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { TriggerOperations } from "./composeTriggerOperations.ts";
import { ENVIRONMENT_SWEEP_MILLISECONDS } from "./server.constants.ts";
import { createTickGuard } from "./schedulerTicks.state.ts";

export type Scheduler = {
  readonly stop: () => undefined;
};

type SchedulerOptions = {
  readonly triggers: Pick<TriggerOperations, "evaluateSchedules" | "pollTriggerSources">;
  /** D79: every machine connected now removes the containers of ended runs, every ten minutes. */
  readonly sweepEnvironments: () => Promise<undefined>;
  readonly clock: SystemClock;
  readonly logger: Logger;
  readonly tickSeconds: number;
};

// One tick checks schedules, then polls the sources that are due. A tick that is still running when the next one is
// due makes that one skip, so a slow poll never piles up.
export const startScheduler = (options: SchedulerOptions): Scheduler => {
  const guard = createTickGuard();

  const tick = async (): Promise<undefined> => {
    if (!guard.begin()) return undefined;

    const now = options.clock.now();
    const ticked = await tryCatchAsync(async () => {
      await options.triggers.evaluateSchedules(now);
      await options.triggers.pollTriggerSources(now);
    });
    if (ticked instanceof WorkOsError) {
      options.logger.warn("A scheduler tick failed.", { message: ticked.message });
    }
    return guard.end();
  };

  const interval = setInterval(() => void tick(), options.tickSeconds * 1000);
  const sweeps = setInterval(() => void options.sweepEnvironments(), ENVIRONMENT_SWEEP_MILLISECONDS);
  return {
    stop: () => {
      clearInterval(interval);
      clearInterval(sweeps);
      return undefined;
    },
  };
};

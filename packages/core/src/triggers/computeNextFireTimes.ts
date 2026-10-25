import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { Cron } from "croner";

/** The next `count` times a cron fires after `after`, in the server's time zone. Five fields, or six with seconds first. */
export const computeNextFireTimes = (cron: string, after: string, count: number): readonly string[] | InvalidRequestError => {
  const schedule = tryCatch(() => new Cron(cron, { paused: true }));
  if (schedule instanceof WorkOsError) return new InvalidRequestError(`"${cron}" is not a cron schedule: ${schedule.message}`);

  return schedule.nextRuns(count, new Date(after)).map((date) => date.toISOString());
};

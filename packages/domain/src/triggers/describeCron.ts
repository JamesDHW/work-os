import { NUMBER_PATTERN, STEP_PATTERN, WEEKDAY_NAMES } from "./describeCron.constants.ts";

type CronFields = {
  readonly minute: string;
  readonly hour: string;
  readonly dayOfMonth: string;
  readonly month: string;
  readonly dayOfWeek: string;
};

/** A plain-English reading of the common cron shapes; anything else is shown as the cron itself. */
export const describeCron = (cron: string): string => {
  const fields = cron.trim().split(/\s+/u);
  switch (fields.length) {
    case 5:
      return describeFields(toCronFields(fields)) ?? `Cron ${cron}`;
    case 6:
      return describeWithSeconds(fields) ?? `Cron ${cron}`;
    default:
      return `Cron ${cron}`;
  }
};

const toCronFields = (fields: readonly string[]): CronFields => {
  const [minute = "", hour = "", dayOfMonth = "", month = "", dayOfWeek = ""] = fields;
  return { minute, hour, dayOfMonth, month, dayOfWeek };
};

const isEveryDate = (fields: CronFields): boolean => fields.dayOfMonth === "*" && fields.month === "*";

const isEveryHourAndDay = (fields: CronFields): boolean => isEveryDate(fields) && fields.hour === "*" && fields.dayOfWeek === "*";

const isFixedTime = (fields: CronFields): boolean => isEveryDate(fields) && NUMBER_PATTERN.test(fields.minute) && NUMBER_PATTERN.test(fields.hour);

const describeFields = (fields: CronFields): string | null => {
  if (isEveryHourAndDay(fields)) return describeWithinHour(fields.minute);
  if (!isFixedTime(fields)) return null;

  return describeTimeOfDay(fields);
};

const describeWithinHour = (minute: string): string | null => {
  const everyMinutes = STEP_PATTERN.exec(minute)?.[1];
  if (everyMinutes !== undefined) return `Every ${everyMinutes} minutes`;
  if (minute === "*") return "Every minute";

  return NUMBER_PATTERN.test(minute) ? `Every hour at :${minute.padStart(2, "0")}` : null;
};

const describeTimeOfDay = (fields: CronFields): string | null => {
  const time = `${fields.hour.padStart(2, "0")}:${fields.minute.padStart(2, "0")}`;
  switch (fields.dayOfWeek) {
    case "*":
      return `Every day at ${time}`;
    case "1-5":
      return `Every weekday at ${time}`;
    default: {
      const weekday = WEEKDAY_NAMES[Number(fields.dayOfWeek)];
      return weekday === undefined ? null : `Every ${weekday} at ${time}`;
    }
  }
};

const describeWithSeconds = (fields: readonly string[]): string | null => {
  const everySeconds = STEP_PATTERN.exec(fields[0] ?? "")?.[1];
  const isRestEvery = fields.slice(1).every((field) => field === "*");
  if (!isRestEvery) return null;

  return everySeconds === undefined ? null : `Every ${everySeconds} seconds`;
};

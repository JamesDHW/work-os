import type { Trigger } from "../../api/apiTypes.ts";

/** Enabled schedules whose next firing falls on the viewer's today, soonest first. */
export const firesToday = (triggers: readonly Trigger[], now: Date): readonly Trigger[] => {
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const isToday = (trigger: Trigger): boolean => trigger.nextFireAt !== null && Date.parse(trigger.nextFireAt) < endOfToday;
  return triggers.filter(isToday).toSorted((first, second) => (first.nextFireAt ?? "").localeCompare(second.nextFireAt ?? ""));
};

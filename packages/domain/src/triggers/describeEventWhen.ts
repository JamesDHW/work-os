import type { SignalFilter } from "./SignalFilter.ts";
import type { EventTriggerWhen } from "./Trigger.ts";

const describeFilter = (filter: SignalFilter): string => `${filter.field} ${filter.operator} "${filter.value}"`;

/** "On github.reviewRequested from github where repository equals "james/app"". */
export const describeEventWhen = (when: EventTriggerWhen): string => {
  const kinds = when.signalKinds.length === 0 ? "anything" : when.signalKinds.join(", ");
  const base = `On ${kinds} from ${when.source}`;
  if (when.filters.length === 0) return base;

  return `${base} where ${when.filters.map(describeFilter).join(" and ")}`;
};

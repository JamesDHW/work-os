import type { RunSummary } from "#web/api/apiTypes.ts";
import { TRIGGER_SOURCE_LABELS } from "./runs.constants.ts";

/** How a run started, in a word or two: "Manual", "Schedule", "GitHub PR", "Home agent". */
export const describeTrigger = (trigger: RunSummary["trigger"]): string => {
  switch (trigger.kind) {
    case "manual":
      return "Manual";
    case "schedule":
      return "Schedule";
    case "event":
      return TRIGGER_SOURCE_LABELS[trigger.source] ?? trigger.source;
    case "homeAgent":
      return "Home agent";
    default:
      return trigger satisfies never;
  }
};

import type { RunState } from "../runs/RunState.ts";
import type { InboxAutomaticCloseReason } from "./InboxItem.ts";

/** How a run's open items close when the run leaves the active states (D72); null while it is still active. */
export const closeReasonForRun = (state: RunState): InboxAutomaticCloseReason | null => {
  switch (state.status) {
    case "failed":
      return "runFailed";
    case "stopped":
    case "completed":
      return "runStopped";
    case "preparing":
    case "running":
    case "waiting":
    case "checking":
    case "reviewing":
      return null;
    default:
      return state satisfies never;
  }
};

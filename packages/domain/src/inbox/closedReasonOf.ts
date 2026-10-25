import type { InboxClosedReason, InboxItemState } from "./InboxItem.ts";

export const closedReasonOf = (state: InboxItemState): InboxClosedReason | null => {
  switch (state.status) {
    case "open":
      return null;
    case "answered":
      return "answered";
    case "closed":
      return state.reason;
    default:
      return state satisfies never;
  }
};

import type { InboxItemState } from "./InboxItem.ts";

export const closedAtOf = (state: InboxItemState): string | null => {
  switch (state.status) {
    case "open":
      return null;
    case "answered":
      return state.answeredAt;
    case "closed":
      return state.closedAt;
    default:
      return state satisfies never;
  }
};

import type { InboxPayload } from "./InboxItem.ts";

/** The two things an item can need (D72): information, or permission. A review approves the run's output. */
export type InboxItemKind = "question" | "approval";

export const inboxItemKind = (payload: InboxPayload): InboxItemKind => {
  switch (payload.kind) {
    case "question":
    case "escalation":
      return "question";
    case "approval":
    case "review":
      return "approval";
    default:
      return payload satisfies never;
  }
};

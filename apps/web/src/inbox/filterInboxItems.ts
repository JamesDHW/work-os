import type { InboxItem } from "#web/api/apiTypes.ts";
import { HANDLED_ITEMS_SHOWN, type InboxFilter } from "./inbox.constants.ts";

/** The items of one inbox tab: open ones by kind (D72), or the most recently handled. The server ranks them. */
export const filterInboxItems = (inboxItems: readonly InboxItem[], filter: InboxFilter): readonly InboxItem[] => {
  const openItems = inboxItems.filter((inboxItem) => inboxItem.status === "open");
  switch (filter) {
    case "all":
      return openItems;
    case "questions":
      return openItems.filter((inboxItem) => inboxItem.kind === "question");
    case "approvals":
      return openItems.filter((inboxItem) => inboxItem.kind === "approval");
    case "handled":
      return listHandledItems(inboxItems);
    default:
      return filter satisfies never;
  }
};

const listHandledItems = (inboxItems: readonly InboxItem[]): readonly InboxItem[] => {
  const handledItems = inboxItems.filter((inboxItem) => inboxItem.status !== "open");
  return handledItems.toSorted((first, second) => (second.closedAt ?? second.createdAt).localeCompare(first.closedAt ?? first.createdAt)).slice(0, HANDLED_ITEMS_SHOWN);
};

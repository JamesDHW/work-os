import type { InboxItem } from "#web/api/apiTypes.ts";
import type { InboxFilter } from "./inbox.constants.ts";

/** Open items in one inbox tab. FYI is everything that blocks nothing. */
export const filterInboxItems = (inboxItems: readonly InboxItem[], filter: InboxFilter): readonly InboxItem[] => {
  const openItems = inboxItems.filter((inboxItem) => inboxItem.status === "open");
  switch (filter) {
    case "all":
      return openItems;
    case "blocking":
      return openItems.filter((inboxItem) => inboxItem.isBlocking);
    case "approvals":
      return openItems.filter((inboxItem) => inboxItem.payload.kind === "approval");
    case "reviews":
      return openItems.filter((inboxItem) => inboxItem.payload.kind === "review");
    case "fyi":
      return openItems.filter((inboxItem) => !inboxItem.isBlocking);
    default:
      return filter satisfies never;
  }
};

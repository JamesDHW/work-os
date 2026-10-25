import type { InboxItem } from "../../api/apiTypes.ts";

/** Blocking items first, then the oldest first within each group: the longest wait is answered first. */
export const rankForHome = (inboxItems: readonly InboxItem[]): readonly InboxItem[] => inboxItems.toSorted(compareForHome);

const compareForHome = (first: InboxItem, second: InboxItem): number => {
  if (first.isBlocking !== second.isBlocking) return first.isBlocking ? -1 : 1;

  return first.createdAt.localeCompare(second.createdAt);
};

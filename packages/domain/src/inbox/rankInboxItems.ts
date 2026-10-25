import type { InboxItem } from "./InboxItem.ts";
import { BLOCKING_PRIORITY, NON_BLOCKING_PRIORITY } from "./rankInboxItems.constants.ts";

/** Blocking first, then oldest first: the longest wait is the most expensive (D72). */
export const rankInboxItems = (inboxItems: readonly InboxItem[]): readonly InboxItem[] => {
  return inboxItems.toSorted(compareInboxItems);
};

const compareInboxItems = (first: InboxItem, second: InboxItem): number => {
  const blockingOrder = blockingPriority(first) - blockingPriority(second);
  if (blockingOrder !== 0) return blockingOrder;

  return first.createdAt.localeCompare(second.createdAt);
};

const blockingPriority = (inboxItem: InboxItem): number => {
  return inboxItem.isBlocking ? BLOCKING_PRIORITY : NON_BLOCKING_PRIORITY;
};

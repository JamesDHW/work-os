import type { InboxItem } from "#web/api/apiTypes.ts";

/** The items of the scoped project (D75). Items without a run (the Home agent's proposals) belong to no project and always show. */
export const scopeInboxItems = (inboxItems: readonly InboxItem[], scopeProjectId: string | null): readonly InboxItem[] => {
  if (scopeProjectId === null) return inboxItems;

  return inboxItems.filter((inboxItem) => inboxItem.runId === null || inboxItem.projectId === scopeProjectId);
};

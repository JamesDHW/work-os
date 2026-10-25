import type { ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { canDismissInboxItem } from "@work-os/domain/inbox/canDismissInboxItem";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import { rankInboxItems } from "@work-os/domain/inbox/rankInboxItems";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { InboxStore } from "./InboxStore.ts";
import type { ReadItemRuns } from "./readItemRuns.ts";

/** An item with what the person may do with it beyond answering. */
export type InboxEntry = {
  readonly inboxItem: InboxItem;
  readonly canDismiss: boolean;
  /** The project of the item's run, for the project scope (D75); null for items without a run. */
  readonly projectId: ProjectId | null;
};

type ListInboxDependencies = {
  readonly inboxStore: Pick<InboxStore, "listInboxItems">;
  readonly readItemRuns: ReadItemRuns;
};

export type ListInbox = (workspaceId: WorkspaceId) => Promise<readonly InboxEntry[] | WorkOsError>;

export const createListInbox = (dependencies: ListInboxDependencies): ListInbox => {
  return async (workspaceId) => {
    const inboxItems = await dependencies.inboxStore.listInboxItems(workspaceId);
    if (inboxItems instanceof WorkOsError) return inboxItems;

    const runs = await dependencies.readItemRuns(inboxItems);
    if (runs instanceof WorkOsError) return runs;

    return rankInboxItems(inboxItems).map((inboxItem) => {
      const run = inboxItem.runId === null ? undefined : runs.get(inboxItem.runId);
      return { inboxItem, canDismiss: canDismissInboxItem(inboxItem, run?.state), projectId: run?.projectId ?? null };
    });
  };
};

import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { canDismissInboxItem } from "@work-os/domain/inbox/canDismissInboxItem";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import { rankInboxItems } from "@work-os/domain/inbox/rankInboxItems";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { InboxStore } from "./InboxStore.ts";
import type { ReadRunStates } from "./readRunStates.ts";

/** An item with what the person may do with it beyond answering. */
export type InboxEntry = {
  readonly inboxItem: InboxItem;
  readonly canDismiss: boolean;
};

type ListInboxDependencies = {
  readonly inboxStore: Pick<InboxStore, "listInboxItems">;
  readonly readRunStates: ReadRunStates;
};

export type ListInbox = (workspaceId: WorkspaceId) => Promise<readonly InboxEntry[] | WorkOsError>;

export const createListInbox = (dependencies: ListInboxDependencies): ListInbox => {
  return async (workspaceId) => {
    const inboxItems = await dependencies.inboxStore.listInboxItems(workspaceId);
    if (inboxItems instanceof WorkOsError) return inboxItems;

    const runStates = await dependencies.readRunStates(inboxItems);
    if (runStates instanceof WorkOsError) return runStates;

    return rankInboxItems(inboxItems).map((inboxItem) => ({
      inboxItem,
      canDismiss: canDismissInboxItem(inboxItem, inboxItem.runId === null ? undefined : runStates.get(inboxItem.runId)),
    }));
  };
};

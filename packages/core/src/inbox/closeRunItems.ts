import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxAutomaticCloseReason } from "@work-os/domain/inbox/InboxItem";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { InboxStore } from "./InboxStore.ts";
import type { InboxWaiters } from "./InboxWaiters.ts";

export type CloseRunItemsInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId;
  readonly reason: InboxAutomaticCloseReason;
};

type CloseRunItemsDependencies = {
  readonly inboxStore: Pick<InboxStore, "listOpenRunItems" | "closeInboxItem">;
  readonly inboxWaiters: Pick<InboxWaiters, "settle">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly clock: SystemClock;
};

export type CloseRunItems = (input: CloseRunItemsInput) => Promise<WorkOsError | undefined>;

/** Closes every open item of a run that no longer needs them (D72) and releases the hooks waiting on them. */
export const createCloseRunItems = (dependencies: CloseRunItemsDependencies): CloseRunItems => {
  return async (input) => {
    const openItems = await dependencies.inboxStore.listOpenRunItems(input.runId);
    if (openItems instanceof WorkOsError) return openItems;
    if (openItems.length === 0) return undefined;

    const state = { status: "closed", reason: input.reason, closedAt: dependencies.clock.now() } as const;
    const closed = await Promise.all(openItems.map((inboxItem) => dependencies.inboxStore.closeInboxItem(inboxItem.id, state)));
    for (const inboxItem of closed) {
      settleClosed(dependencies.inboxWaiters, inboxItem);
    }
    dependencies.eventBus.publish({ kind: "inboxUpdated", workspaceId: input.workspaceId });
    return closed.find((inboxItem): inboxItem is WorkOsError => inboxItem instanceof WorkOsError);
  };
};

const settleClosed = (inboxWaiters: Pick<InboxWaiters, "settle">, inboxItem: Awaited<ReturnType<InboxStore["closeInboxItem"]>>): void => {
  if (inboxItem instanceof WorkOsError) return;
  inboxWaiters.settle(inboxItem.id, inboxItem.state);
};

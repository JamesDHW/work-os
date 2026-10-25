import type { InboxItemId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { canDismissInboxItem } from "@work-os/domain/inbox/canDismissInboxItem";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import { ConflictError } from "@work-os/shared/ConflictError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { InboxStore } from "./InboxStore.ts";
import type { InboxWaiters } from "./InboxWaiters.ts";
import type { ReadRunStates } from "./readRunStates.ts";

export type DismissInboxItemInput = {
  readonly workspaceId: WorkspaceId;
  readonly inboxItemId: InboxItemId;
};

type DismissInboxItemDependencies = {
  readonly inboxStore: Pick<InboxStore, "findInboxItem" | "closeInboxItem">;
  readonly inboxWaiters: Pick<InboxWaiters, "settle">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly clock: SystemClock;
  readonly readRunStates: ReadRunStates;
};

export type DismissInboxItem = (input: DismissInboxItemInput) => Promise<InboxItem | WorkOsError>;

/** Moves an item of a finished run to Handled. A live question cannot be dismissed; it is answered (D72). */
export const createDismissInboxItem = (dependencies: DismissInboxItemDependencies): DismissInboxItem => {
  return async (input) => {
    const inboxItem = await dependencies.inboxStore.findInboxItem(input.workspaceId, input.inboxItemId);
    if (inboxItem instanceof WorkOsError) return inboxItem;

    const runStates = await dependencies.readRunStates([inboxItem]);
    if (runStates instanceof WorkOsError) return runStates;
    const runState = inboxItem.runId === null ? undefined : runStates.get(inboxItem.runId);
    if (!canDismissInboxItem(inboxItem, runState)) return new ConflictError("Only items of a finished run can be dismissed.");

    const dismissed = await dependencies.inboxStore.closeInboxItem(inboxItem.id, { status: "closed", reason: "dismissed", closedAt: dependencies.clock.now() });
    if (dismissed instanceof WorkOsError) return dismissed;

    dependencies.inboxWaiters.settle(dismissed.id, dismissed.state);
    dependencies.eventBus.publish({ kind: "inboxUpdated", workspaceId: dismissed.workspaceId });
    return dismissed;
  };
};

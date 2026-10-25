import { describe, expect, it } from "vitest";

import { toInboxItemId, toRunId, toWorkspaceId, type InboxItemId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem, InboxItemState } from "@work-os/domain/inbox/InboxItem";

import type { ClosedInboxItemState } from "./InboxStore.ts";
import { createCloseRunItems } from "./closeRunItems.ts";

const question: InboxItem = {
  id: toInboxItemId("item-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  runId: toRunId("run-1"),
  origin: { kind: "agentQuestion", taskId: "task-1" },
  title: "Which branch?",
  isBlocking: true,
  payload: { kind: "question", question: "Which branch?", options: [] },
  state: { status: "open" },
  createdAt: "2026-10-25T09:00:00.000Z",
};

describe("closeRunItems", () => {
  it("closes the run's open items with the reason and releases what waits on them", async () => {
    const settled: [InboxItemId, InboxItemState][] = [];
    const closeRunItems = createCloseRunItems({
      inboxStore: {
        listOpenRunItems: async () => [question],
        closeInboxItem: async (inboxItemId, state: ClosedInboxItemState) => ({ ...question, id: inboxItemId, state }),
      },
      inboxWaiters: { settle: (inboxItemId, state) => void settled.push([inboxItemId, state]) },
      eventBus: { publish: () => undefined },
      clock: { now: () => "2026-10-25T09:05:00.000Z" },
    });

    expect(await closeRunItems({ workspaceId: question.workspaceId, runId: toRunId("run-1"), reason: "runFailed" })).toBeUndefined();
    expect(settled).toEqual([[question.id, { status: "closed", reason: "runFailed", closedAt: "2026-10-25T09:05:00.000Z" }]]);
  });
});

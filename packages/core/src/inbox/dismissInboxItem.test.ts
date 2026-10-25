import { describe, expect, it } from "vitest";

import { toInboxItemId, toRunId, toWorkspaceId, type RunId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { Run } from "@work-os/domain/runs/Run";
import type { RunState } from "@work-os/domain/runs/RunState";
import { ConflictError } from "@work-os/shared/ConflictError";

import { startedRun } from "../triggers/triggerFixtures.test.ts";
import { createDismissInboxItem } from "./dismissInboxItem.ts";

const approval: InboxItem = {
  id: toInboxItemId("item-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  runId: toRunId("run-1"),
  origin: { kind: "runReview" },
  title: "Review",
  isBlocking: true,
  payload: { kind: "review", summary: "Done", changedFileCount: 1 },
  state: { status: "open" },
  createdAt: "2026-10-25T09:00:00.000Z",
};

const setUp = (runState: RunState | undefined) =>
  createDismissInboxItem({
    inboxStore: { findInboxItem: async () => approval, closeInboxItem: async (_inboxItemId, state) => ({ ...approval, state }) },
    inboxWaiters: { settle: () => undefined },
    eventBus: { publish: () => undefined },
    clock: { now: () => "2026-10-25T10:00:00.000Z" },
    readItemRuns: async () => new Map<RunId, Run>(runState === undefined ? [] : [[toRunId("run-1"), { ...startedRun, state: runState }]]),
  });

describe("dismissInboxItem", () => {
  it("moves an item of a finished run to Handled", async () => {
    const dismissed = await setUp({ status: "completed", outcome: "unreviewed" })({ workspaceId: approval.workspaceId, inboxItemId: approval.id });

    expect(dismissed).toMatchObject({ state: { status: "closed", reason: "dismissed", closedAt: "2026-10-25T10:00:00.000Z" } });
  });

  it("refuses while the run still waits on the item", async () => {
    const refused = await setUp({ status: "reviewing" })({ workspaceId: approval.workspaceId, inboxItemId: approval.id });

    expect(refused).toBeInstanceOf(ConflictError);
  });
});

import { describe, expect, it } from "vitest";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { filterInboxItems } from "./filterInboxItems.ts";

const inboxItemWith = (id: string, overrides: Partial<InboxItem>): InboxItem => ({
  id,
  runId: null,
  projectId: null,
  kind: "question",
  title: id,
  isBlocking: true,
  payload: { kind: "question", question: "?", options: [], allowFreeText: true },
  status: "open",
  closedReason: null,
  closedAt: null,
  answer: null,
  answeredBy: null,
  canDismiss: false,
  createdAt: "2026-10-25T10:00:00.000Z",
  ...overrides,
});

const inboxItems = [
  inboxItemWith("question", {}),
  inboxItemWith("review", { kind: "approval", isBlocking: false, payload: { kind: "review", summary: "", changedFileCount: 0 } }),
  inboxItemWith("answered", { status: "answered", closedReason: "answered", closedAt: "2026-10-25T10:05:00.000Z" }),
  inboxItemWith("stopped", { status: "closed", closedReason: "runStopped", closedAt: "2026-10-25T10:10:00.000Z" }),
];

describe("filterInboxItems", () => {
  it("lists every open item under All", () => {
    expect(filterInboxItems(inboxItems, "all").map((inboxItem) => inboxItem.id)).toEqual(["question", "review"]);
  });

  it("splits questions from approvals, which include reviews", () => {
    expect(filterInboxItems(inboxItems, "questions").map((inboxItem) => inboxItem.id)).toEqual(["question"]);
    expect(filterInboxItems(inboxItems, "approvals").map((inboxItem) => inboxItem.id)).toEqual(["review"]);
  });

  it("lists handled items newest first, whatever closed them", () => {
    expect(filterInboxItems(inboxItems, "handled").map((inboxItem) => inboxItem.id)).toEqual(["stopped", "answered"]);
  });
});

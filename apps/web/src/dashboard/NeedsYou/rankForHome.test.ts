import { describe, expect, it } from "vitest";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { rankForHome } from "./rankForHome.ts";

const inboxItem = (id: string, isBlocking: boolean, createdAt: string): InboxItem => ({
  id,
  runId: null,
  projectId: null,
  kind: "question",
  title: id,
  isBlocking,
  payload: { kind: "escalation", reason: "" },
  status: "open",
  closedReason: null,
  closedAt: null,
  answer: null,
  answeredBy: null,
  canDismiss: false,
  createdAt,
});

describe("rankForHome", () => {
  it("puts blocking items first and the longest wait first within each group", () => {
    const ranked = rankForHome([
      inboxItem("later", false, "2026-10-25T09:00:00.000Z"),
      inboxItem("new-blocking", true, "2026-10-25T10:00:00.000Z"),
      inboxItem("old-blocking", true, "2026-10-25T08:00:00.000Z"),
    ]);

    expect(ranked.map((rankedItem) => rankedItem.id)).toEqual(["old-blocking", "new-blocking", "later"]);
  });
});

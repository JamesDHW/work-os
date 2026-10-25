import { describe, expect, it } from "vitest";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { filterInboxItems } from "./filterInboxItems.ts";

const inboxItemWith = (id: string, overrides: Partial<InboxItem>): InboxItem => ({
  id,
  runId: null,
  title: id,
  isBlocking: true,
  payload: { kind: "question", question: "?", options: [], allowFreeText: true },
  status: "open",
  answeredBy: null,
  createdAt: "2026-10-25T10:00:00.000Z",
  ...overrides,
});

const inboxItems = [
  inboxItemWith("question", {}),
  inboxItemWith("review", { isBlocking: false, payload: { kind: "review", summary: "", changedFileCount: 0 } }),
  inboxItemWith("done", { status: "answered" }),
];

describe("filterInboxItems", () => {
  it("lists open items only", () => {
    expect(filterInboxItems(inboxItems, "all").map((inboxItem) => inboxItem.id)).toEqual(["question", "review"]);
  });

  it("splits blocking from FYI and picks reviews", () => {
    expect(filterInboxItems(inboxItems, "blocking").map((inboxItem) => inboxItem.id)).toEqual(["question"]);
    expect(filterInboxItems(inboxItems, "fyi").map((inboxItem) => inboxItem.id)).toEqual(["review"]);
    expect(filterInboxItems(inboxItems, "reviews").map((inboxItem) => inboxItem.id)).toEqual(["review"]);
  });
});

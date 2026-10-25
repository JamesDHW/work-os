import { describe, expect, it } from "vitest";

import { toSignalId, toWorkspaceId } from "../identifiers/Identifiers.ts";
import { matchesFilters } from "./matchesFilters.ts";
import type { Signal } from "./Signal.ts";

const signal: Signal = {
  id: toSignalId("signal-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  source: "email",
  kind: "email.received",
  externalId: "x",
  title: "Invoice for October",
  url: null,
  projectId: null,
  payload: { from: "Billing <billing@acme.test>", labels: ["finance", "urgent"], isDirect: true },
  occurredAt: "",
  seenAt: "",
};

describe("matchesFilters", () => {
  it("matches any value of a list field and ignores case for equals and contains", () => {
    expect(matchesFilters([{ field: "labels", operator: "equals", value: "URGENT" }], signal)).toBe(true);
    expect(matchesFilters([{ field: "from", operator: "contains", value: "@ACME.test" }], signal)).toBe(true);
    expect(matchesFilters([{ field: "subject", operator: "contains", value: "invoice" }], signal)).toBe(true);
  });

  it("reads flags as true or false, false when the source does not say", () => {
    expect(matchesFilters([{ field: "isDirect", operator: "equals", value: "true" }], signal)).toBe(true);
    expect(matchesFilters([{ field: "mentionsMe", operator: "equals", value: "false" }], signal)).toBe(true);
  });

  it("falls back from from to author", () => {
    expect(matchesFilters([{ field: "from", operator: "equals", value: "octocat" }], { ...signal, payload: { author: "octocat" } })).toBe(true);
  });

  it("does not match a field the signal lacks or an invalid pattern", () => {
    expect(matchesFilters([{ field: "channel", operator: "contains", value: "" }], signal)).toBe(false);
    expect(matchesFilters([{ field: "subject", operator: "matches", value: "(" }], signal)).toBe(false);
  });
});

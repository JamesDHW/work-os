import { describe, expect, it } from "vitest";

import { toProjectId, toSignalId, toWorkspaceId } from "../identifiers/Identifiers.ts";
import type { Signal } from "../triggers/Signal.ts";
import { describeSignalOrigin } from "./describeSignalOrigin.ts";
import { routeSignal } from "./routeSignal.ts";

const signal: Signal = {
  id: toSignalId("signal-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  source: "email",
  kind: "email.received",
  externalId: "x",
  title: "Invoice",
  url: null,
  projectId: null,
  payload: { from: "Billing <billing@Acme.test>" },
  occurredAt: "",
  seenAt: "",
};

const rule = { name: "acme", source: "email", filter: { field: "from", operator: "contains", value: "@acme.test" }, projectId: toProjectId("project-1") } as const;

describe("routeSignal", () => {
  it("places a signal by the first matching rule of its source", () => {
    expect(routeSignal([rule], signal)).toBe("project-1");
    expect(routeSignal([{ ...rule, source: "slack" }], signal)).toBeNull();
  });

  it("keeps a project the source chose", () => {
    expect(routeSignal([rule], { ...signal, projectId: toProjectId("project-2") })).toBe("project-2");
  });
});

describe("describeSignalOrigin", () => {
  it("prefers the repository, then the channel, then the sender's domain", () => {
    expect(describeSignalOrigin({ ...signal, payload: { repository: "james/app", channel: "C1" } })).toEqual({ field: "repository", operator: "equals", value: "james/app" });
    expect(describeSignalOrigin({ ...signal, payload: { channel: "C1" } })).toEqual({ field: "channel", operator: "equals", value: "C1" });
    expect(describeSignalOrigin(signal)).toEqual({ field: "from", operator: "contains", value: "@acme.test" });
    expect(describeSignalOrigin({ ...signal, payload: {} })).toBeNull();
  });
});

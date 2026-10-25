import { describe, expect, it } from "vitest";

import { toProjectId, toSignalId, toStandardId, toTriggerId, toUserId, toWorkspaceId } from "../identifiers/Identifiers.ts";
import { matchesSignal } from "./matchesSignal.ts";
import type { Signal } from "./Signal.ts";
import type { Trigger } from "./Trigger.ts";

const trigger: Trigger = {
  id: toTriggerId("trigger-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  name: "PR reviews",
  standardId: toStandardId("respond-to-pr-review"),
  projectId: toProjectId("project-1"),
  autonomy: "draft",
  promptTemplate: "",
  when: { kind: "event", source: "github", signalKinds: ["github.reviewRequested"] },
  isEnabled: true,
  createdBy: toUserId("user-1"),
  createdAt: "2026-10-25T08:00:00.000Z",
  lastFiredAt: null,
};

const signal: Signal = {
  id: toSignalId("signal-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  source: "github",
  kind: "github.reviewRequested",
  externalId: "x",
  title: "",
  url: null,
  projectId: toProjectId("project-1"),
  payload: {},
  occurredAt: "",
  seenAt: "",
};

describe("matchesSignal", () => {
  it("matches its source, kinds and project", () => {
    expect(matchesSignal(trigger, signal)).toBe(true);
    expect(matchesSignal(trigger, { ...signal, projectId: null })).toBe(true);
  });

  it("ignores other kinds, other projects and disabled triggers", () => {
    expect(matchesSignal(trigger, { ...signal, kind: "github.mentioned" })).toBe(false);
    expect(matchesSignal(trigger, { ...signal, projectId: toProjectId("project-2") })).toBe(false);
    expect(matchesSignal({ ...trigger, isEnabled: false }, signal)).toBe(false);
    expect(matchesSignal({ ...trigger, when: { kind: "schedule", cron: "* * * * *" } }, signal)).toBe(false);
  });
});

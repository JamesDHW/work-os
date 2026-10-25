import { describe, expect, it } from "vitest";

import { toAgentId, toEnvironmentId, toInboxItemId, toProjectId, toRunId, toRunnerId, toSignalId, toStandardId, toTriggerId, toUserId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import { matchesSignal } from "@work-os/domain/triggers/matchesSignal";
import type { Run } from "@work-os/domain/runs/Run";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { Trigger } from "@work-os/domain/triggers/Trigger";

export const scheduleTrigger: Trigger = {
  id: toTriggerId("trigger-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  name: "Weekly report",
  standardId: toStandardId("task"),
  projectId: toProjectId("project-1"),
  autonomy: "supervised",
  promptTemplate: "Write the {{trigger.name}}",
  when: { kind: "schedule", cron: "0 9 * * 1" },
  isEnabled: true,
  createdBy: toUserId("user-1"),
  createdAt: "2026-10-19T08:00:00.000Z",
  lastFiredAt: null,
};

export const eventTrigger: Trigger = {
  ...scheduleTrigger,
  id: toTriggerId("trigger-2"),
  name: "PR reviews",
  autonomy: "draft",
  promptTemplate: "Respond to {{signal.title}}",
  when: { kind: "event", source: "github", signalKinds: ["github.reviewRequested"], filters: [] },
};

export const reviewSignal: Signal = {
  id: toSignalId("signal-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  source: "github",
  kind: "github.reviewRequested",
  externalId: "ada/app#7:review-requested:ada",
  title: "Add a login page",
  url: "https://github.com/ada/app/pull/7",
  projectId: toProjectId("project-1"),
  payload: {},
  occurredAt: "2026-10-25T09:00:00.000Z",
  seenAt: "2026-10-25T09:00:00.000Z",
};

export const startedRun: Run = {
  id: toRunId("run-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  projectId: toProjectId("project-1"),
  standardId: toStandardId("task"),
  principal: { kind: "user", userId: toUserId("user-1") },
  spec: {
    runId: toRunId("run-1"),
    prompt: "",
    project: { id: toProjectId("project-1"), runnerId: toRunnerId("runner-1"), path: "/work/app" },
    standard: { id: toStandardId("task"), packageRevision: "abc", criteria: "", method: "", checks: [], review: "required" },
    agent: { id: toAgentId("default"), model: { provider: "scripted", modelId: "scripted" }, thinkingLevel: "off", instructions: "" },
    skills: [],
    capabilities: [],
    environment: { id: toEnvironmentId("default"), devcontainer: {}, egress: [] },
  },
  addedCapabilities: [],
  state: { status: "preparing" },
  summary: null,
  outputs: null,
  conversationId: null,
  createdAt: "2026-10-25T09:01:00.000Z",
  updatedAt: "2026-10-25T09:01:00.000Z",
};

export const fyiItem: InboxItem = {
  id: toInboxItemId("item-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  runId: null,
  origin: { kind: "triggerObserved", triggerId: "trigger-2" },
  title: "",
  isBlocking: false,
  payload: { kind: "fyi", text: "", url: null },
  state: { status: "open" },
  createdAt: "2026-10-25T09:01:00.000Z",
};

describe("trigger fixtures", () => {
  it("pair an event trigger with a signal it matches", () => {
    expect(matchesSignal(eventTrigger, reviewSignal)).toBe(true);
  });
});

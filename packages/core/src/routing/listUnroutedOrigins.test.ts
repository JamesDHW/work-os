import { describe, expect, it } from "vitest";

import { toProjectId, toSignalId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Signal } from "@work-os/domain/triggers/Signal";

import { createListUnroutedOrigins } from "./listUnroutedOrigins.ts";

const workspaceId = toWorkspaceId("workspace-1");

const slackSignal = (id: string, channel: string, projectId: string | null = null): Signal => ({
  id: toSignalId(id),
  workspaceId,
  source: "slack",
  kind: "slack.mentioned",
  externalId: id,
  title: `Message ${id}`,
  url: null,
  projectId: projectId === null ? null : toProjectId(projectId),
  payload: { channel },
  occurredAt: "",
  seenAt: `2026-10-25T10:0${id}:00.000Z`,
});

describe("listUnroutedOrigins", () => {
  it("groups signals no project claims by origin, newest first, leaving out what a rule now places", async () => {
    const signals = [slackSignal("3", "C-general"), slackSignal("2", "C-general"), slackSignal("1", "C-app"), slackSignal("0", "C-ops", "project-1")];
    const listUnroutedOrigins = createListUnroutedOrigins({
      signalStore: { listSignals: async () => signals },
      routingRuleStore: {
        listRoutingRules: async () => [{ name: "app", source: "slack", filter: { field: "channel", operator: "equals", value: "c-app" }, projectId: toProjectId("project-2") }],
      },
    });

    expect(await listUnroutedOrigins(workspaceId)).toEqual([
      { source: "slack", filter: { field: "channel", operator: "equals", value: "C-general" }, signalCount: 2, lastTitle: "Message 3", lastSeenAt: "2026-10-25T10:03:00.000Z" },
    ]);
  });
});

import { describe, expect, it } from "vitest";

import { toProjectId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Signal } from "@work-os/domain/triggers/Signal";

import { createReceiveSignals } from "./receiveSignals.ts";
import { eventTrigger } from "./triggerFixtures.test.ts";

const draft = {
  kind: "slack.mentioned",
  externalId: "C-general:1",
  title: "Can you look at the deploy?",
  url: null,
  projectId: null,
  payload: { channel: "C-general" },
  occurredAt: "2026-10-25T10:00:00.000Z",
};

const setUp = () => {
  const saved: Signal[] = [];
  const fired: string[] = [];
  const receiveSignals = createReceiveSignals({
    signalStore: { saveSignal: async (signal) => (saved.push(signal), { signal, isNew: true }) },
    routingRuleStore: {
      listRoutingRules: async () => [{ name: "general", source: "slack", filter: { field: "channel", operator: "equals", value: "c-general" }, projectId: toProjectId("project-1") }],
    },
    triggerStore: { listTriggers: async () => [{ ...eventTrigger, when: { kind: "event", source: "slack", signalKinds: [], filters: [{ field: "subject", operator: "contains", value: "deploy" }] } }] },
    fireTrigger: async (input) => {
      fired.push(input.trigger.id);
      return { id: "firing-1", triggerId: input.trigger.id, signalId: null, runId: null, inboxItemId: null, outcome: "observed", message: null, firedAt: input.firedAt };
    },
    eventBus: { publish: () => undefined },
    randomSource: { createId: () => "signal-1" },
    logger: { info: () => undefined, warn: () => undefined, error: () => undefined },
  });
  return { receiveSignals, saved, fired };
};

describe("receiveSignals", () => {
  it("places an unplaced signal by a routing rule, then fires the triggers of that project whose filters hold", async () => {
    const { receiveSignals, saved, fired } = setUp();

    await receiveSignals({ workspaceId: toWorkspaceId("workspace-1"), source: "slack", drafts: [draft], now: "2026-10-25T10:00:01.000Z" });

    expect(saved.map((signal) => signal.projectId)).toEqual(["project-1"]);
    expect(fired).toEqual(["trigger-2"]);
  });

  it("does not fire when a filter fails", async () => {
    const { receiveSignals, fired } = setUp();

    await receiveSignals({ workspaceId: toWorkspaceId("workspace-1"), source: "slack", drafts: [{ ...draft, title: "Lunch?" }], now: "2026-10-25T10:00:01.000Z" });

    expect(fired).toEqual([]);
  });
});

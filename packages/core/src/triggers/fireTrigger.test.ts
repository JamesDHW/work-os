import { describe, expect, it } from "vitest";

import type { OpenInboxItemInput } from "../inbox/openInboxItem.ts";
import type { StartRunInput } from "../runs/startRun.ts";
import { createFireTrigger } from "./fireTrigger.ts";
import { eventTrigger, fyiItem, reviewSignal, scheduleTrigger, startedRun } from "./triggerFixtures.test.ts";
import type { TriggerChange } from "./TriggerStore.ts";

const setUp = () => {
  const started: StartRunInput[] = [];
  const opened: OpenInboxItemInput[] = [];
  const changes: TriggerChange[] = [];
  const fireTrigger = createFireTrigger({
    startRun: async (input) => (started.push(input), startedRun),
    openInboxItem: async (input) => (opened.push(input), fyiItem),
    triggerStore: {
      recordFiring: async (firing) => firing,
      updateTrigger: async (_workspaceId, _triggerId, change) => (changes.push(change), scheduleTrigger),
    },
    eventBus: { publish: () => undefined },
    randomSource: { createId: () => "firing-1" },
  });
  return { fireTrigger, started, opened, changes };
};

describe("fireTrigger", () => {
  it("starts a run for the trigger's creator, under the trigger's autonomy, with the prompt filled from the signal", async () => {
    const { fireTrigger, started, changes } = setUp();

    const firing = await fireTrigger({ trigger: eventTrigger, signal: reviewSignal, firedAt: "2026-10-25T09:01:00.000Z" });

    expect(firing).toMatchObject({ outcome: "started", runId: "run-1", signalId: "signal-1" });
    expect(started).toMatchObject([
      {
        userId: "user-1",
        standardId: "task",
        prompt: "Respond to Add a login page",
        autonomy: "draft",
        trigger: { kind: "event", triggerId: "trigger-2", source: "github", signalId: "signal-1" },
      },
    ]);
    expect(changes).toEqual([{ lastFiredAt: "2026-10-25T09:01:00.000Z" }]);
  });

  it("only raises an FYI item under observe", async () => {
    const { fireTrigger, started, opened } = setUp();

    const firing = await fireTrigger({ trigger: { ...eventTrigger, autonomy: "observe" }, signal: reviewSignal, firedAt: "2026-10-25T09:01:00.000Z" });

    expect(firing).toMatchObject({ outcome: "observed", inboxItemId: "item-1", runId: null });
    expect(started).toEqual([]);
    expect(opened).toMatchObject([{ isBlocking: false, payload: { kind: "fyi", url: "https://github.com/ada/app/pull/7" } }]);
  });
});

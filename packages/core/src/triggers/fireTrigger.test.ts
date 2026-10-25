import { describe, expect, it } from "vitest";

import type { StartRunInput } from "../runs/startRun.ts";
import { createFireTrigger } from "./fireTrigger.ts";
import type { RecordWorkOsSignalInput } from "./recordWorkOsSignal.ts";
import { eventTrigger, reviewSignal, scheduleTrigger, startedRun } from "./triggerFixtures.test.ts";
import type { TriggerChange } from "./TriggerStore.ts";

const setUp = () => {
  const started: StartRunInput[] = [];
  const recorded: RecordWorkOsSignalInput[] = [];
  const changes: TriggerChange[] = [];
  const fireTrigger = createFireTrigger({
    startRun: async (input) => (started.push(input), startedRun),
    recordWorkOsSignal: async (input) => (recorded.push(input), reviewSignal),
    triggerStore: {
      recordFiring: async (firing) => firing,
      updateTrigger: async (_workspaceId, _triggerId, change) => (changes.push(change), scheduleTrigger),
    },
    eventBus: { publish: () => undefined },
    randomSource: { createId: () => "firing-1" },
  });
  return { fireTrigger, started, recorded, changes };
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

  it("only leaves a signal on Home under observe, never an inbox item", async () => {
    const { fireTrigger, started, recorded } = setUp();

    const firing = await fireTrigger({ trigger: { ...eventTrigger, autonomy: "observe" }, signal: reviewSignal, firedAt: "2026-10-25T09:01:00.000Z" });

    expect(firing).toMatchObject({ outcome: "observed", inboxItemId: null, runId: null });
    expect(started).toEqual([]);
    expect(recorded).toMatchObject([{ kind: "triggerObserved", projectId: eventTrigger.projectId, url: "https://github.com/ada/app/pull/7" }]);
  });
});

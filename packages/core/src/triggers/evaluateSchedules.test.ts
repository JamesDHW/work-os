import { describe, expect, it } from "vitest";

import type { Trigger } from "@work-os/domain/triggers/Trigger";

import { createEvaluateSchedules } from "./evaluateSchedules.ts";
import type { FireTriggerInput } from "./fireTrigger.ts";
import { eventTrigger, scheduleTrigger } from "./triggerFixtures.test.ts";

const evaluate = async (triggers: readonly Trigger[], now: string): Promise<readonly FireTriggerInput[]> => {
  const fired: FireTriggerInput[] = [];
  const evaluateSchedules = createEvaluateSchedules({
    triggerStore: { listEnabledTriggers: async () => triggers },
    fireTrigger: async (input) => (fired.push(input), { id: "firing", triggerId: input.trigger.id, signalId: null, runId: null, inboxItemId: null, outcome: "started", message: null, firedAt: now }),
    logger: { info: () => undefined, warn: () => undefined, error: () => undefined },
  });
  await evaluateSchedules(now);
  return fired;
};

describe("evaluateSchedules", () => {
  // The cron reads the server's own time zone; these times are far enough from Monday 09:00 anywhere in Europe.
  it("fires a schedule once its next time after creation has passed", async () => {
    expect(await evaluate([scheduleTrigger], "2026-10-22T12:00:00.000Z")).toEqual([]);
    expect(await evaluate([scheduleTrigger], "2026-10-26T12:00:00.000Z")).toMatchObject([{ trigger: { id: "trigger-1" }, signal: null }]);
  });

  it("counts from the last firing, and ignores event triggers", async () => {
    const firedMonday = { ...scheduleTrigger, lastFiredAt: "2026-10-26T12:00:00.000Z" };

    expect(await evaluate([firedMonday, eventTrigger], "2026-10-28T12:00:00.000Z")).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";

import type { RecordModelUsageInput } from "@work-os/core/usage/recordModelUsage";
import type { RunToolHandlers } from "@work-os/core/runs/RunToolHandlers";
import { toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createModelCatalogue } from "../models/createModelCatalogue.ts";
import { createScriptedProvider } from "../models/createScriptedProvider.ts";
import { openAgentHarness } from "../openAgentHarness.ts";

const silentLogger = { info: () => undefined, warn: () => undefined, error: () => undefined };
const model = { provider: "scripted", modelId: "scripted" };

const openHarness = async (recorded: RecordModelUsageInput[]) => {
  const handlers: RunToolHandlers = {
    askUser: async () => "",
    callCapability: async () => "ok",
    completeRun: async () => ({ message: "", isFinished: true }),
    execInRun: async () => ({ exitCode: 0, output: "", isTimedOut: false }),
    loadSkill: async () => "",
    handleTurnSettled: async () => undefined,
    reportRunActivity: async () => undefined,
    recordModelUsage: async (input) => (recorded.push(input), undefined),
  };
  const responses = [
    { text: "First.", toolCalls: [] },
    { text: "Second.", toolCalls: [] },
  ];
  const { models } = createModelCatalogue({ extraProviders: [createScriptedProvider({ kind: "queue", responses })], environment: {} });
  const homeHandlers = { callHomeCapability: async () => "ok", reportHomeActivity: async () => undefined };
  return openAgentHarness({ storage: { kind: "memory" }, models, handlers, homeHandlers, logger: silentLogger });
};

describe("configureConversation (D78)", () => {
  it("leaves a settings entry in the transcript and records each call's thinking level", async () => {
    const recorded: RecordModelUsageInput[] = [];
    const harness = await openHarness(recorded);
    if (harness instanceof WorkOsError) return expect.unreachable(harness.message);
    const runtime = harness.agentRuntime;
    const conversationId = await runtime.startHomeConversation({ workspaceId: toWorkspaceId("workspace-1"), model, thinkingLevel: "medium", instructions: "Help." });
    if (conversationId instanceof WorkOsError) return expect.unreachable(conversationId.message);

    const lastText = async (): Promise<string> => {
      const transcript = await runtime.readTranscript(conversationId);
      return transcript instanceof WorkOsError ? "" : (transcript.entries.at(-1)?.text ?? "");
    };
    await runtime.submitMessage({ conversationId, text: "One", mode: "followUp", requestId: "request-1" });
    await expect.poll(lastText).toBe("First.");
    expect(await runtime.configureConversation({ conversationId, model, thinkingLevel: "high", chosen: { model: null, effort: "high" } })).toBeUndefined();
    await runtime.submitMessage({ conversationId, text: "Two", mode: "followUp", requestId: "request-2" });
    await expect.poll(lastText).toBe("Second.");

    const transcript = await runtime.readTranscript(conversationId);
    if (transcript instanceof WorkOsError) return expect.unreachable(transcript.message);
    expect(transcript.entries.map((entry) => entry.role)).toEqual(["user", "assistant", "setting", "user", "assistant"]);
    expect(transcript.entries[2]?.text).toBe("Model: the agent's own · Effort: high");
    expect(transcript.settings).toEqual({ model: null, effort: "high" });

    await runtime.watchHomeConversation(toWorkspaceId("workspace-1"), conversationId);
    await expect.poll(() => recorded.at(-1)?.calls.map((call) => call.thinkingLevel)).toEqual(["medium", "high"]);
    await harness.close();
  });
});

import { describe, expect, it } from "vitest";

import type { CallHomeCapabilityInput, HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import type { RunToolHandlers, TurnSettledInput } from "@work-os/core/runs/RunToolHandlers";
import { toAgentId, toEnvironmentId, toProjectId, toRunId, toRunnerId, toStandardId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { RunSpec } from "@work-os/domain/runs/RunSpec";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createModelCatalogue } from "./models/createModelCatalogue.ts";
import { createScriptedProvider } from "./models/createScriptedProvider.ts";
import type { ScriptedResponse } from "./models/ScriptedResponse.ts";
import { openAgentHarness } from "./openAgentHarness.ts";

const runId = toRunId("run-1");
const spec: RunSpec = {
  runId,
  prompt: "Say hello",
  project: { id: toProjectId("project-1"), runnerId: toRunnerId("runner-1"), path: "/work/app" },
  standard: { id: toStandardId("task"), packageRevision: "abc", criteria: "", method: "", checks: [], review: "required" },
  agent: { id: toAgentId("default"), model: { provider: "scripted", modelId: "scripted" }, thinkingLevel: "off", instructions: "" },
  skills: [],
  capabilities: [],
  environment: { id: toEnvironmentId("default"), devcontainer: {}, egress: [] },
};
const silentLogger = { info: () => undefined, warn: () => undefined, error: () => undefined };
const idleHomeHandlers: HomeToolHandlers = { callHomeCapability: async () => "ok", reportHomeActivity: async () => undefined };

const startScriptedRun = async (responses: readonly ScriptedResponse[], overrides: Partial<RunToolHandlers>) => {
  const settled = Promise.withResolvers<TurnSettledInput>();
  const commands: string[] = [];
  const handlers: RunToolHandlers = {
    askUser: async () => "README.md",
    callCapability: async () => "ok",
    completeRun: async () => ({ message: "Checks passed.", isFinished: true }),
    execInRun: async (input) => {
      commands.push(`${input.cwd ?? ""}$ ${input.command}`);
      input.onOutput?.("hi\n");
      return { exitCode: 0, output: "hi\n", isTimedOut: false };
    },
    loadSkill: async () => "skill",
    handleTurnSettled: async (input) => (settled.resolve(input), undefined),
    reportRunActivity: async () => undefined,
    recordModelUsage: async () => undefined,
    ...overrides,
  };
  const { models } = createModelCatalogue({ extraProviders: [createScriptedProvider({ kind: "queue", responses })], environment: {} });
  const harness = await openAgentHarness({ storage: { kind: "memory" }, models, handlers, homeHandlers: idleHomeHandlers, logger: silentLogger });
  if (harness instanceof WorkOsError) return expect.unreachable(harness.message);

  const conversationId = await harness.agentRuntime.startConversation({ runId, spec, instructions: "Be brief.", workspacePath: "/workspace" });
  if (conversationId instanceof WorkOsError) return expect.unreachable(conversationId.message);
  await harness.agentRuntime.submitMessage({ conversationId, text: "Go", mode: "followUp", requestId: "request-1" });
  return { harness, conversationId, settled: settled.promise, commands };
};

describe("openAgentHarness", () => {
  it("runs tools through the run handlers and reports the final answer", async () => {
    const asked: string[] = [];
    const run = await startScriptedRun(
      [
        { text: "", toolCalls: [{ name: "ask_user", arguments: { question: "Which file?" } }] },
        { text: "", toolCalls: [{ name: "bash", arguments: { command: "echo hi" } }] },
        { text: "Done for now.", toolCalls: [] },
      ],
      { askUser: async (input) => (asked.push(input.question), "README.md") },
    );

    expect(await run.settled).toEqual({ runId, answerText: "Done for now." });
    expect(asked).toEqual(["Which file?"]);
    expect(run.commands).toEqual(["/workspace$ echo hi"]);
    const transcript = await run.harness.agentRuntime.readTranscript(run.conversationId);
    if (transcript instanceof WorkOsError) return expect.unreachable(transcript.message);
    expect(transcript.entries.map((entry) => entry.role)).toEqual(["user", "tool", "tool", "tool", "tool", "assistant"]);
    await run.harness.close();
  });

  it("ends the run without another model turn when complete finishes it", async () => {
    const summaries: string[] = [];
    const run = await startScriptedRun([{ text: "", toolCalls: [{ name: "complete", arguments: { summary: "Said hello." } }] }], {
      completeRun: async (input) => (summaries.push(input.summary), { message: "Checks passed.", isFinished: true }),
      handleTurnSettled: async () => undefined,
    });
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(summaries).toEqual(["Said hello."]);
    const transcript = await run.harness.agentRuntime.readTranscript(run.conversationId);
    if (transcript instanceof WorkOsError) return expect.unreachable(transcript.message);
    expect(transcript.entries.at(-1)).toMatchObject({ role: "tool", toolName: "complete", text: "Checks passed." });
    await run.harness.close();
  });

  it("gives the Home conversation its capability tool and nothing that touches a folder", async () => {
    const calls: CallHomeCapabilityInput[] = [];
    const commands: string[] = [];
    const responses = [
      { text: "", toolCalls: [{ name: "bash", arguments: { command: "ls" } }] },
      { text: "", toolCalls: [{ name: "use_capability", arguments: { capability: "workos.run.list", target: "", arguments: {} } }] },
      { text: "Nothing is running.", toolCalls: [] },
    ];
    const handlers: RunToolHandlers = {
      askUser: async () => "",
      callCapability: async () => "ok",
      completeRun: async () => ({ message: "", isFinished: true }),
      execInRun: async (input) => (commands.push(input.command), { exitCode: 0, output: "", isTimedOut: false }),
      loadSkill: async () => "",
      handleTurnSettled: async () => undefined,
      reportRunActivity: async () => undefined,
      recordModelUsage: async () => undefined,
    };
    const homeHandlers: HomeToolHandlers = { ...idleHomeHandlers, callHomeCapability: async (input) => (calls.push(input), "[]") };
    const { models } = createModelCatalogue({ extraProviders: [createScriptedProvider({ kind: "queue", responses })], environment: {} });
    const harness = await openAgentHarness({ storage: { kind: "memory" }, models, handlers, homeHandlers, logger: silentLogger });
    if (harness instanceof WorkOsError) return expect.unreachable(harness.message);

    const workspaceId = toWorkspaceId("workspace-1");
    const model = { provider: "scripted", modelId: "scripted" };
    const conversationId = await harness.agentRuntime.startHomeConversation({ workspaceId, model, thinkingLevel: "off", instructions: "Help." });
    if (conversationId instanceof WorkOsError) return expect.unreachable(conversationId.message);
    await harness.agentRuntime.submitMessage({ conversationId, text: "What is running?", mode: "followUp", requestId: "request-1" });
    await expect.poll(async () => {
      const transcript = await harness.agentRuntime.readTranscript(conversationId);
      return transcript instanceof WorkOsError ? "" : (transcript.entries.at(-1)?.text ?? "");
    }).toBe("Nothing is running.");

    expect(commands).toEqual([]);
    expect(calls).toMatchObject([{ workspaceId, capabilityId: "workos.run.list", target: "" }]);
    await harness.close();
  });
});

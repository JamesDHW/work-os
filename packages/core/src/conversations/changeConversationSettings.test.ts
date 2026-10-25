import { describe, expect, it } from "vitest";

import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ConfigureConversationInput } from "../runs/AgentRuntime.ts";
import { createChangeConversationSettings } from "./changeConversationSettings.ts";

const defaults = { model: { provider: "anthropic", modelId: "sonnet" }, thinkingLevel: "medium" } as const;

const setUp = () => {
  const configured: ConfigureConversationInput[] = [];
  const change = createChangeConversationSettings({
    agentRuntime: { configureConversation: async (input) => (configured.push(input), undefined) },
    modelCatalogue: { listAvailableModels: async () => [{ providerId: "lmstudio", modelId: "qwen", name: "Qwen", reference: "lmstudio/qwen" }] },
  });
  return { change, configured };
};

describe("changeConversationSettings", () => {
  it("configures the chosen model and effort", async () => {
    const { change, configured } = setUp();

    expect(await change({ conversationId: "c1", chosen: { model: "lmstudio/qwen", effort: "low" }, defaults })).toBeUndefined();
    expect(configured).toEqual([{ conversationId: "c1", model: { provider: "lmstudio", modelId: "qwen" }, thinkingLevel: "low", chosen: { model: "lmstudio/qwen", effort: "low" } }]);
  });

  it("goes back to the agent's own when nothing is chosen", async () => {
    const { change, configured } = setUp();

    await change({ conversationId: "c1", chosen: { model: null, effort: null }, defaults });
    expect(configured[0]).toMatchObject({ model: defaults.model, thinkingLevel: "medium" });
  });

  it("refuses a model no working provider offers", async () => {
    const { change, configured } = setUp();

    expect(await change({ conversationId: "c1", chosen: { model: "anthropic/gone", effort: null }, defaults })).toBeInstanceOf(WorkOsError);
    expect(configured).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";

import type { AgentPreset } from "../agents/AgentPreset.ts";
import { toAgentId } from "../identifiers/Identifiers.ts";
import { chooseRunModel } from "./chooseRunModel.ts";

const agent: AgentPreset = { id: toAgentId("default"), name: "Default", model: "default", thinkingLevel: "medium", skills: [], instructions: "" };

describe("chooseRunModel", () => {
  it("prefers the standard's tier, then the agent's, then the agent's model", () => {
    const aliases = { default: "lmstudio/qwen", fast: "lmstudio/small", capable: "anthropic/claude" };

    expect(chooseRunModel(agent, { tier: "fast" }, aliases)).toEqual({ provider: "lmstudio", modelId: "small" });
    expect(chooseRunModel({ ...agent, tier: "capable" }, null, aliases)).toEqual({ provider: "anthropic", modelId: "claude" });
    expect(chooseRunModel(agent, { tier: undefined }, aliases)).toEqual({ provider: "lmstudio", modelId: "qwen" });
  });

  it("runs every tier on the default model until the workspace sets the others", () => {
    expect(chooseRunModel({ ...agent, tier: "capable" }, { tier: "fast" }, { default: "lmstudio/qwen" })).toEqual({ provider: "lmstudio", modelId: "qwen" });
  });
});

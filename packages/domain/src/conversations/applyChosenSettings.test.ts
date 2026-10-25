import { describe, expect, it } from "vitest";

import { WorkOsError } from "@work-os/shared/WorkOsError";

import { applyChosenSettings } from "./applyChosenSettings.ts";
import { describeSettingsChange } from "./describeSettingsChange.ts";

const defaults = { model: { provider: "anthropic", modelId: "claude-sonnet-5-5" }, thinkingLevel: "medium" } as const;

describe("applyChosenSettings", () => {
  it("keeps the agent's own model and thinking level when nothing is chosen", () => {
    expect(applyChosenSettings({ model: null, effort: null }, defaults)).toEqual(defaults);
  });

  it("uses the chosen model and effort", () => {
    expect(applyChosenSettings({ model: "lmstudio/qwen3-coder", effort: "high" }, defaults)).toEqual({ model: { provider: "lmstudio", modelId: "qwen3-coder" }, thinkingLevel: "high" });
  });

  it("refuses a model that is not provider/model", () => {
    expect(applyChosenSettings({ model: "fast", effort: null }, defaults)).toBeInstanceOf(WorkOsError);
  });
});

describe("describeSettingsChange", () => {
  it("names each choice, or the agent's own", () => {
    expect(describeSettingsChange({ model: null, effort: "low" })).toBe("Model: the agent's own · Effort: low");
  });
});

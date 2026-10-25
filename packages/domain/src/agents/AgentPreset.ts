import type { AgentId } from "../identifiers/Identifiers.ts";
import type { ModelTier } from "../models/ModelTier.ts";

export type ThinkingLevel = "off" | "minimal" | "low" | "medium" | "high";

export type AgentPreset = {
  readonly id: AgentId;
  readonly name: string;
  /** An alias or provider/model; the tier wins when both are set. */
  readonly model: string;
  readonly tier?: ModelTier | undefined;
  readonly thinkingLevel: ThinkingLevel;
  readonly skills: readonly string[];
  readonly instructions: string;
};

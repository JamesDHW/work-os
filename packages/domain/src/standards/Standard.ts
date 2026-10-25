import type { AgentId, CapabilityId, StandardId } from "../identifiers/Identifiers.ts";
import type { ModelTier } from "../models/ModelTier.ts";
import type { Autonomy } from "./Autonomy.ts";

export type ReviewPolicy = "required" | "optional" | "none";

export type Check = {
  readonly name: string;
  readonly command: string;
};

export type Standard = {
  readonly id: StandardId;
  readonly describes: string;
  readonly consumer: string;
  readonly agentId: AgentId;
  readonly skills: readonly string[];
  readonly capabilities: readonly CapabilityId[];
  readonly egress: readonly string[];
  readonly checks: readonly Check[];
  readonly review: ReviewPolicy;
  readonly autonomy: Autonomy;
  /** Overrides the agent's tier for this kind of work (D59). */
  readonly tier?: ModelTier | undefined;
  readonly inputHint?: string | undefined;
  readonly criteria: string;
  readonly method: string;
};

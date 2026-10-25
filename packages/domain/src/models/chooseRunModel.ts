import type { AgentPreset } from "../agents/AgentPreset.ts";
import type { ModelReference } from "../agents/ModelReference.ts";
import { resolveModelReference, type UnknownModelError } from "../agents/resolveModelReference.ts";
import type { Standard } from "../standards/Standard.ts";
import { withTierFallback } from "./withTierFallback.ts";

/** The standard's tier, else the agent's tier, else the agent's own model (an alias or provider/model), as D59 orders them. */
export const chooseRunModel = (agent: AgentPreset, standard: Pick<Standard, "tier"> | null, aliases: Readonly<Record<string, string>>): ModelReference | UnknownModelError => {
  const wanted = standard?.tier ?? agent.tier ?? agent.model;
  return resolveModelReference(wanted, withTierFallback(aliases));
};

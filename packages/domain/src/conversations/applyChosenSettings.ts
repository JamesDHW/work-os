import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ThinkingLevel } from "../agents/AgentPreset.ts";
import type { ModelReference } from "../agents/ModelReference.ts";
import { resolveModelReference, type UnknownModelError } from "../agents/resolveModelReference.ts";
import type { AgentDefaults, ChosenSettings } from "./ConversationSettings.ts";

export type AppliedSettings = {
  readonly model: ModelReference;
  readonly thinkingLevel: ThinkingLevel;
};

/** The model and thinking level a conversation runs with: each choice, or the agent's own where there is none. */
export const applyChosenSettings = (chosen: ChosenSettings, defaults: AgentDefaults): AppliedSettings | UnknownModelError => {
  if (chosen.model === null) return { model: defaults.model, thinkingLevel: chosen.effort ?? defaults.thinkingLevel };

  const model = resolveModelReference(chosen.model, {});
  if (model instanceof WorkOsError) return model;
  return { model, thinkingLevel: chosen.effort ?? defaults.thinkingLevel };
};

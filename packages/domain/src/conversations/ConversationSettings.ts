import type { ThinkingLevel } from "../agents/AgentPreset.ts";
import type { ModelReference } from "../agents/ModelReference.ts";
import type { Effort } from "./Effort.ts";

/** What the person chose in the composer for one conversation (D78); null keeps the agent's own. */
export type ChosenSettings = {
  /** `<provider>/<model>`. */
  readonly model: string | null;
  readonly effort: Effort | null;
};

/** The agent's own model and thinking level, which a null choice falls back to. */
export type AgentDefaults = {
  readonly model: ModelReference;
  readonly thinkingLevel: ThinkingLevel;
};

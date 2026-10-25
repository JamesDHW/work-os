import type { ModelThinkingLevel } from "@earendil-works/pi-ai";
import type { ThinkingLevel } from "@work-os/domain/agents/AgentPreset";

import { KNOWN_THINKING_LEVELS } from "./settingsEntry.constants.ts";

const isKnown = (level: ModelThinkingLevel): level is ThinkingLevel => KNOWN_THINKING_LEVELS.some((known) => known === level);

/** pi-ai's level as work-os names it; the levels work-os never sets (above high) are not recorded. */
export const toKnownThinkingLevel = (level: ModelThinkingLevel | undefined): ThinkingLevel | null => {
  if (level === undefined) return null;
  return isKnown(level) ? level : null;
};

import type { ChosenSettings } from "./ConversationSettings.ts";

/** The line a settings change leaves in the transcript, as the chips read it. */
export const describeSettingsChange = (chosen: ChosenSettings): string =>
  `Model: ${chosen.model ?? "the agent's own"} · Effort: ${chosen.effort ?? "the agent's own"}`;

import type { ChosenSettings } from "./ConversationSettings.ts";

/** A conversation whose composer has not changed anything: the agent's own model and effort. */
export const NO_CHOSEN_SETTINGS: ChosenSettings = { model: null, effort: null };

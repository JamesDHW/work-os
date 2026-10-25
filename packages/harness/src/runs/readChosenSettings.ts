import type { EntryRecord } from "@earendil-works/pi-durable";
import type { ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";
import { NO_CHOSEN_SETTINGS } from "@work-os/domain/conversations/conversationSettings.constants";

import { readSettingsEntry } from "./readSettingsEntries.ts";

/** The latest composer choice in the conversation (D78), or none. */
export const readChosenSettings = (entries: readonly EntryRecord[]): ChosenSettings => {
  const latest = entries.map(readSettingsEntry).findLast((settings) => settings !== null);
  return latest?.chosen ?? NO_CHOSEN_SETTINGS;
};

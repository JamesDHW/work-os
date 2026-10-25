import type { EntryRecord } from "@earendil-works/pi-durable";
import { SettingsEntrySchema, type SettingsEntry } from "@work-os/protocol/conversations/settingsEntry.schema";

import { SETTINGS_ENTRY_KIND } from "./settingsEntry.constants.ts";

/** The settings carried by an entry, or null for any other entry. */
export const readSettingsEntry = (entry: EntryRecord): SettingsEntry | null => {
  if (entry.kind !== SETTINGS_ENTRY_KIND) return null;

  const parsed = SettingsEntrySchema.safeParse(entry.data);
  return parsed.success ? parsed.data : null;
};

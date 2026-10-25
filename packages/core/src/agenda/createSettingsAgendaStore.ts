import type { AgendaEntry } from "@work-os/domain/agenda/AgendaEntry";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SettingsStore } from "../system/SettingsStore.ts";
import { AGENDA_KEY_PREFIX } from "./agenda.constants.ts";
import type { AgendaStore } from "./AgendaStore.ts";

const isAgendaEntry = (value: unknown): value is AgendaEntry => typeof value === "object" && value !== null && "startsAt" in value && "endsAt" in value && "title" in value;

const parseEntries = (text: string): readonly AgendaEntry[] => {
  const parsed = tryCatch((): unknown => JSON.parse(text));
  return Array.isArray(parsed) ? parsed.filter(isAgendaEntry) : [];
};

// An agenda is small (a day or two of events per source) and rewritten whole, so a settings row per source is enough.
export const createSettingsAgendaStore = (settingsStore: SettingsStore): AgendaStore => ({
  saveAgenda: async (workspaceId, sourceId, entries) => settingsStore.writeSetting(`${AGENDA_KEY_PREFIX}:${workspaceId}:${sourceId}`, JSON.stringify(entries)),
  readAgenda: async (workspaceId, sourceId) => {
    const text = await settingsStore.readSetting(`${AGENDA_KEY_PREFIX}:${workspaceId}:${sourceId}`);
    if (text instanceof WorkOsError) return text;
    return text === null ? [] : parseEntries(text);
  },
});

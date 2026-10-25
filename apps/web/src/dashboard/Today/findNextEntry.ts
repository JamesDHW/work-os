import type { AgendaEntry } from "../../api/apiTypes.ts";

/** The timed entry under way or starting next; all-day entries are never "next". Null when the day is over. */
export const findNextEntry = (entries: readonly AgendaEntry[], now: Date): AgendaEntry | null =>
  entries.find((entry) => !entry.isAllDay && Date.parse(entry.endsAt) > now.getTime()) ?? null;

import type { AgendaEntry } from "./AgendaEntry.ts";

/** The entry is under way at some point between `from` and `to`. */
export const overlapsRange = (entry: AgendaEntry, from: string, to: string): boolean => Date.parse(entry.startsAt) < Date.parse(to) && Date.parse(entry.endsAt) > Date.parse(from);

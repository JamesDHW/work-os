import type { AgendaEntry } from "./AgendaEntry.ts";

const formatClock = (time: string): string => new Date(time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const describeEntry = (entry: AgendaEntry): string => {
  const when = entry.isAllDay ? "all day" : `${formatClock(entry.startsAt)}–${formatClock(entry.endsAt)}`;
  const where = entry.location === null ? "" : `, ${entry.location}`;
  return `- ${when} ${entry.title} (${entry.origin}${where})`;
};

/** Today's calendar as lines for the Home agent, in the server's time zone; empty when there is nothing. */
export const describeAgenda = (entries: readonly AgendaEntry[]): string => {
  if (entries.length === 0) return "";

  return [`Today's calendar (server time, now ${formatClock(new Date().toISOString())}):`, ...entries.map(describeEntry)].join("\n");
};

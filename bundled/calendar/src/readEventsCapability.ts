import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { CALENDAR_CONNECTION_KIND, DAY_MILLISECONDS, READ_MAXIMUM_DAYS } from "./calendar.constants.ts";
import { calendarCredential } from "./calendarCredential.ts";
import { readCalendars } from "./readCalendars.ts";

const isValidRange = (from: number, to: number): boolean => Number.isFinite(from) && Number.isFinite(to) && to > from && to - from <= READ_MAXIMUM_DAYS * DAY_MILLISECONDS;

export const readEventsCapability = defineCapability({
  id: "calendar.events.read",
  connectionKind: CALENDAR_CONNECTION_KIND,
  description: `Events in your calendars between two times (ISO 8601), at most ${String(READ_MAXIMUM_DAYS)} days apart. Target: empty. Arguments: from, to (default: the next 24 hours).`,
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ from: z.string().optional(), to: z.string().optional() }),
  execute: async (context) => {
    const subscriptions = await calendarCredential(context.secret).readCredential();
    if (subscriptions instanceof CapabilityError) return subscriptions;

    const from = context.arguments.from === undefined ? Date.now() : Date.parse(context.arguments.from);
    const to = context.arguments.to === undefined ? from + DAY_MILLISECONDS : Date.parse(context.arguments.to);
    if (!isValidRange(from, to)) return new CapabilityError(`Give from and to as ISO times, from before to, at most ${String(READ_MAXIMUM_DAYS)} days apart.`);

    const events = await readCalendars(context.http, subscriptions, { from: new Date(from), to: new Date(to) });
    if (events instanceof CapabilityError) return events;
    if (events.length === 0) return "No events in that range.";
    return events.map((event) => `${event.startsAt} – ${event.endsAt} [${event.calendar}] ${event.title}${event.location === null ? "" : ` (${event.location})`}`).join("\n");
  },
});

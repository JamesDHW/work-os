import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { AgendaEntry, SignalDraft, TriggerSourcePoll, TriggerSourcePollResult } from "@work-os/sdk/defineTriggerSource";
import { z } from "zod";

import { EVENT_ADDED_KIND, EVENT_STARTING_KIND, HOUR_MILLISECONDS, KNOWN_EVENT_LIMIT, LOOKAHEAD_HOURS, LOOKBEHIND_HOURS, MINUTE_MILLISECONDS, STARTING_SOON_MINUTES } from "./calendar.constants.ts";
import { calendarCredential } from "./calendarCredential.ts";
import type { CalendarEvent } from "./expandEvents.ts";
import { readCalendars } from "./readCalendars.ts";

const CalendarPollStateSchema = z.object({
  /**
   * Events (by UID, so a recurring series counts once as its occurrences come into view) already seen; the first poll
   * only records them, so connecting a calendar does not announce everything in it.
   */
  known: z.array(z.string()).optional(),
});

const startsSoon = (event: CalendarEvent, now: number): boolean => {
  const startsAt = Date.parse(event.startsAt);
  return !event.isAllDay && startsAt > now && startsAt <= now + STARTING_SOON_MINUTES * MINUTE_MILLISECONDS;
};

// Events starting within the next quarter of an hour and events that appeared since the last poll, from every
// subscribed calendar; and the next two days as the agenda Home shows.
export const pollCalendar = async (poll: TriggerSourcePoll): Promise<TriggerSourcePollResult | CapabilityError> => {
  const subscriptions = await calendarCredential(poll.secret).readCredential();
  if (subscriptions instanceof CapabilityError) return subscriptions;

  const now = Date.parse(poll.now);
  const range = { from: new Date(now - LOOKBEHIND_HOURS * HOUR_MILLISECONDS), to: new Date(now + LOOKAHEAD_HOURS * HOUR_MILLISECONDS) };
  const events = await readCalendars(poll.http, subscriptions, range);
  if (events instanceof CapabilityError) return events;

  const known = CalendarPollStateSchema.safeParse(poll.state).data?.known;
  const upcoming = events.filter((event) => Date.parse(event.endsAt) > now);
  const added = known === undefined ? [] : uniqueByUid(upcoming.filter((event) => !known.includes(event.uid)));
  const signals = [...upcoming.filter((event) => startsSoon(event, now)).map((event) => toSignal(event, EVENT_STARTING_KIND, poll.now)), ...added.map((event) => toSignal(event, EVENT_ADDED_KIND, poll.now))];
  const nextKnown = [...new Set([...events.map((event) => event.uid), ...(known ?? [])])].slice(0, KNOWN_EVENT_LIMIT);
  return { signals, state: { known: nextKnown }, agenda: events.map(toAgendaEntry) };
};

/** The start as hh:mm in UTC, for prompts; Home shows times in the browser's zone. */
const uniqueByUid = (events: readonly CalendarEvent[]): readonly CalendarEvent[] => [...new Map(events.map((event) => [event.uid, event] as const)).values()];

const formatTime = (event: CalendarEvent): string => {
  if (event.isAllDay) return "all day";

  return event.startsAt.slice(11, 16);
};

const toSignal = (event: CalendarEvent, kind: string, now: string): SignalDraft => ({
  kind,
  externalId: `${event.occurrenceId}:${kind}`,
  title: kind === EVENT_STARTING_KIND ? `Starting soon: ${event.title}` : `New on ${event.calendar}: ${event.title}`,
  url: null,
  projectId: null,
  payload: {
    channel: event.calendar,
    subject: event.title,
    from: event.organizer ?? "",
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    isAllDay: event.isAllDay,
    location: event.location ?? "",
    uid: event.uid,
    time: formatTime(event),
  },
  occurredAt: kind === EVENT_STARTING_KIND ? event.startsAt : now,
});

const toAgendaEntry = (event: CalendarEvent): AgendaEntry => ({
  id: event.occurrenceId,
  title: event.title,
  startsAt: event.startsAt,
  endsAt: event.endsAt,
  isAllDay: event.isAllDay,
  origin: event.calendar,
  location: event.location,
  url: null,
});

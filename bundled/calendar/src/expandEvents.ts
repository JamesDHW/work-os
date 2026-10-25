import { attempt } from "@work-os/sdk/attempt";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import ICAL from "ical.js";

import { MAXIMUM_OCCURRENCES } from "./calendar.constants.ts";

/** One occurrence of an event, with instants as ISO strings. */
export type CalendarEvent = {
  readonly uid: string;
  readonly occurrenceId: string;
  readonly title: string;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly isAllDay: boolean;
  readonly location: string | null;
  readonly organizer: string | null;
  readonly calendar: string;
};

type Range = { readonly from: Date; readonly to: Date };

const isBlank = (text: string | null | undefined): text is null | undefined | "" => text === null || text === undefined || text.length === 0;

const emptyToNull = (text: string | null | undefined): string | null => (isBlank(text) ? null : text);

const toEvent = (event: ICAL.Event, start: ICAL.Time, end: ICAL.Time, calendar: string): CalendarEvent => ({
  uid: event.uid,
  occurrenceId: `${event.uid}@${start.toString()}`,
  title: emptyToNull(event.summary) ?? "(no title)",
  startsAt: start.toJSDate().toISOString(),
  endsAt: end.toJSDate().toISOString(),
  isAllDay: start.isDate,
  location: emptyToNull(event.location),
  organizer: emptyToNull(event.organizer)?.replace(/^mailto:/iu, "") ?? null,
  calendar,
});

const overlaps = (start: ICAL.Time, end: ICAL.Time, range: Range): boolean => start.toJSDate() < range.to && end.toJSDate() > range.from;

type OccurrenceTime = ICAL.Time | null | undefined;

type Series = {
  readonly master: ICAL.Event;
  /** Moved or changed occurrences, by the Unix time of the occurrence they replace. */
  readonly exceptions: ReadonlyMap<number, ICAL.Event>;
};

const isOccurrence = (time: OccurrenceTime): time is ICAL.Time => time !== null && time !== undefined;

const isPast = (range: Range) => (time: OccurrenceTime): boolean => !isOccurrence(time) || time.toJSDate() >= range.to;

const occurrenceAt = (series: Series, time: ICAL.Time, range: Range, calendar: string): readonly CalendarEvent[] => {
  const exception = series.exceptions.get(time.toUnixTime());
  if (exception !== undefined) return overlaps(exception.startDate, exception.endDate, range) ? [toEvent(exception, exception.startDate, exception.endDate, calendar)] : [];

  const end = time.clone();
  end.addDuration(series.master.duration);
  return overlaps(time, end, range) ? [toEvent(series.master, time, end, calendar)] : [];
};

const occurrencesOf = (series: Series, range: Range, calendar: string): readonly CalendarEvent[] => {
  const { master } = series;
  if (!master.isRecurring()) return overlaps(master.startDate, master.endDate, range) ? [toEvent(master, master.startDate, master.endDate, calendar)] : [];

  // The iterator runs from the series' first occurrence and ends after its last one, or at the cap.
  const iterator = master.iterator();
  const times: readonly OccurrenceTime[] = Array.from({ length: MAXIMUM_OCCURRENCES }, (): OccurrenceTime => iterator.next());
  const end = times.findIndex(isPast(range));
  const candidates = (end === -1 ? times : times.slice(0, end)).filter(isOccurrence);
  return candidates.flatMap((time) => occurrenceAt(series, time, range, calendar));
};

const parseCalendar = (icsText: string): ICAL.Component | CapabilityError => {
  const parsed: unknown = ICAL.parse(icsText);
  if (!Array.isArray(parsed)) return new CapabilityError("The address did not return a single calendar.");

  return new ICAL.Component(parsed);
};

const toSeries = (components: readonly ICAL.Component[]): readonly Series[] => {
  const events = components.map((component) => new ICAL.Event(component));
  const exceptions = events.filter((event) => event.isRecurrenceException());
  return events
    .filter((event) => !event.isRecurrenceException())
    .map((master) => ({
      master,
      exceptions: new Map(exceptions.filter((exception) => exception.uid === master.uid).map((exception) => [exception.recurrenceId.toUnixTime(), exception])),
    }));
};

/**
 * Every occurrence that overlaps the range in one ICS document, recurring events expanded and moved occurrences
 * applied. Time zones defined in the document are registered first, so local times convert correctly.
 */
export const expandEvents = (icsText: string, calendar: string, range: Range): readonly CalendarEvent[] | CapabilityError => {
  const root = attempt(`${calendar} is not a calendar file`, () => parseCalendar(icsText));
  if (root instanceof CapabilityError) return root;

  for (const timezone of root.getAllSubcomponents("vtimezone")) {
    ICAL.TimezoneService.register(timezone);
  }
  const events = attempt(`${calendar} has an event that could not be read`, () => toSeries(root.getAllSubcomponents("vevent")).flatMap((series) => occurrencesOf(series, range, calendar)));
  if (events instanceof CapabilityError) return events;
  return events.toSorted((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt));
};

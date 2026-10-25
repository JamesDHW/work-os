import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { HttpClient } from "@work-os/sdk/HostServices";

import type { CalendarSubscription } from "./calendarCredential.ts";
import { expandEvents, type CalendarEvent } from "./expandEvents.ts";

type Range = { readonly from: Date; readonly to: Date };

const readCalendar = async (http: HttpClient, subscription: CalendarSubscription, range: Range): Promise<readonly CalendarEvent[] | CapabilityError> => {
  const response = await http.send({ method: "GET", url: subscription.url, headers: { accept: "text/calendar" } });
  if (response instanceof CapabilityError) return response;
  if (response.status !== 200) return new CapabilityError(`${subscription.label} answered ${response.status}.`);
  if (typeof response.body !== "string") return new CapabilityError(`${subscription.label} did not return a calendar file.`);

  return expandEvents(response.body, subscription.label, range);
};

/** Every subscribed calendar's occurrences in the range, in start order. One failing calendar fails the read. */
export const readCalendars = async (http: HttpClient, subscriptions: readonly CalendarSubscription[], range: Range): Promise<readonly CalendarEvent[] | CapabilityError> => {
  const calendars = await Promise.all(subscriptions.map(async (subscription) => readCalendar(http, subscription, range)));
  const failure = calendars.find((calendar) => calendar instanceof CapabilityError);
  if (failure !== undefined) return failure;

  return calendars.flatMap((calendar) => (calendar instanceof CapabilityError ? [] : calendar)).toSorted((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt));
};

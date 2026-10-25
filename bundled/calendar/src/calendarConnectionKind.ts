import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineConnectionKind } from "@work-os/sdk/defineConnectionKind";

import { CALENDAR_CONNECTION_KIND, HOUR_MILLISECONDS, LOOKAHEAD_HOURS } from "./calendar.constants.ts";
import { calendarCredential } from "./calendarCredential.ts";
import { readCalendars } from "./readCalendars.ts";

export const calendarConnectionKind = defineConnectionKind({
  kind: CALENDAR_CONNECTION_KIND,
  label: "Calendar",
  help: "Private ICS addresses, read-only: Google Calendar → Settings → your calendar → Secret address in iCal format; iCloud → Share calendar → Public calendar; Outlook → Publish a calendar. Anyone with the address can read the calendar, so it is stored like a password.",
  fields: [
    {
      name: "calendars",
      label: "Calendars",
      help: "One per line, optionally with a label: Work | https://…/basic.ics",
      isSecret: true,
      isOptional: false,
      input: "lines",
      placeholder: "Work | https://calendar.google.com/calendar/ical/…/basic.ics",
    },
  ],
  test: async ({ secret, http }) => {
    const subscriptions = await calendarCredential(secret).readCredential();
    if (subscriptions instanceof CapabilityError) return subscriptions;

    const now = Date.now();
    const events = await readCalendars(http, subscriptions, { from: new Date(now), to: new Date(now + LOOKAHEAD_HOURS * HOUR_MILLISECONDS) });
    if (events instanceof CapabilityError) return events;
    return `Read ${String(subscriptions.length)} calendars: ${String(events.length)} events in the next two days.`;
  },
});

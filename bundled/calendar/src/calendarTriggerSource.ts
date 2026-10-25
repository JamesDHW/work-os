import { defineTriggerSource } from "@work-os/sdk/defineTriggerSource";

import { CALENDAR_CONNECTION_KIND, CALENDAR_SOURCE_ID, EVENT_ADDED_KIND, EVENT_STARTING_KIND, POLL_INTERVAL_SECONDS } from "./calendar.constants.ts";
import { pollCalendar } from "./pollCalendar.ts";

export const calendarTriggerSource = defineTriggerSource({
  id: CALENDAR_SOURCE_ID,
  connectionKind: CALENDAR_CONNECTION_KIND,
  description: "Events in your private calendar addresses; the next two days also show in Home's Today.",
  signalKinds: [
    { kind: EVENT_STARTING_KIND, description: "An event starts within 15 minutes." },
    { kind: EVENT_ADDED_KIND, description: "An event appeared in the next two days." },
  ],
  intervalSeconds: POLL_INTERVAL_SECONDS,
  poll: pollCalendar,
});

import { createServer, type ServerResponse } from "http";

import { CALENDAR_EVENT_LASTS_MILLISECONDS, CALENDAR_EVENT_STARTS_IN_MILLISECONDS } from "./e2e.constants.ts";

// A private ICS address whose one event always starts ten minutes after the request, so the calendar source reports it
// as starting soon on its first poll.

export type CalendarStub = {
  readonly close: () => Promise<void>;
};

const toIcsTime = (time: number): string => new Date(time).toISOString().replaceAll(/[-:]/gu, "").replace(/\.\d{3}/u, "");

const calendar = (now: number): string =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//work-os//e2e//EN",
    "BEGIN:VEVENT",
    "UID:team-sync@work-os",
    "SUMMARY:Team sync",
    "LOCATION:Room 2",
    `DTSTART:${toIcsTime(now + CALENDAR_EVENT_STARTS_IN_MILLISECONDS)}`,
    `DTEND:${toIcsTime(now + CALENDAR_EVENT_STARTS_IN_MILLISECONDS + CALENDAR_EVENT_LASTS_MILLISECONDS)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

const sendCalendar = (response: ServerResponse): void => {
  response.writeHead(200, { "content-type": "text/calendar" });
  response.end(calendar(Date.now()));
};

export const startCalendarStub = async (port: number): Promise<CalendarStub> => {
  const server = createServer((_request, response) => sendCalendar(response));
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { close: async () => new Promise<void>((resolve) => server.close(() => resolve())) };
};

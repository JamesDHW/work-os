import { describe, expect, it } from "vitest";

import { calendarIcs } from "./calendarFixture.test.ts";
import { expandEvents } from "./expandEvents.ts";

describe("expandEvents", () => {
  it("expands recurring events in their time zone, applies moved occurrences and keeps all-day events", () => {
    const events = expandEvents(calendarIcs, "Work", { from: new Date("2026-10-25T00:00:00Z"), to: new Date("2026-10-27T00:00:00Z") });
    if (events instanceof Error) return expect.unreachable(events.message);

    expect(events.map((event) => [event.title, event.startsAt, event.isAllDay])).toEqual([
      // 09:30 BST on the 25th is 08:30 UTC… but the clocks go back at 02:00 that morning, so it is 09:30 GMT.
      ["Standup", "2026-10-25T09:30:00.000Z", false],
      ["Design review", "2026-10-25T14:00:00.000Z", false],
      ["Holiday", "2026-10-26T00:00:00.000Z", true],
      ["Standup (moved)", "2026-10-26T11:00:00.000Z", false],
    ]);
    expect(events[1]).toMatchObject({ location: "Room 2", organizer: "bob@acme.test", calendar: "Work" });
  });

  it("refuses text that is not a calendar", () => {
    expect(expandEvents("<html>", "Work", { from: new Date(0), to: new Date() })).toBeInstanceOf(Error);
  });
});

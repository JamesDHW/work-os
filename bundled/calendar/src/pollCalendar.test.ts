import { describe, expect, it } from "vitest";

import type { HttpResponse } from "@work-os/sdk/HostServices";

import { calendarIcs } from "./calendarFixture.test.ts";
import { pollCalendar } from "./pollCalendar.ts";

const http = { send: async (): Promise<HttpResponse> => ({ status: 200, body: calendarIcs, headers: {} }) };
const secret = "Work | webcal://calendar.test/work.ics";

describe("pollCalendar", () => {
  it("records what exists on the first poll, then reports new events and events starting within 15 minutes", async () => {
    const first = await pollCalendar({ http, secret, projects: [], state: {}, now: "2026-10-25T09:20:00.000Z" });
    if (first instanceof Error) return expect.unreachable(first.message);

    expect(first.signals.map((signal) => [signal.kind, signal.title])).toEqual([["calendar.eventStarting", "Starting soon: Standup"]]);
    expect(first.agenda?.map((entry) => entry.title)).toContain("Design review");

    const withoutReview = { known: ["standup@work-os", "holiday@work-os"] };
    const second = await pollCalendar({ http, secret, projects: [], state: withoutReview, now: "2026-10-25T13:50:00.000Z" });
    if (second instanceof Error) return expect.unreachable(second.message);
    expect(second.signals.map((signal) => [signal.kind, signal.title])).toEqual([
      ["calendar.eventStarting", "Starting soon: Design review"],
      ["calendar.eventAdded", "New on Work: Design review"],
    ]);
    expect(second.signals[0]?.payload).toMatchObject({ channel: "Work", subject: "Design review", from: "bob@acme.test" });
  });
});

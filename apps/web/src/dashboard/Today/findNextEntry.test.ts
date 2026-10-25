import { describe, expect, it } from "vitest";

import type { AgendaEntry } from "../../api/apiTypes.ts";
import { findNextEntry } from "./findNextEntry.ts";

const entry = (id: string, startsAt: string, endsAt: string, isAllDay = false): AgendaEntry => ({
  id,
  sourceId: "calendar",
  title: id,
  startsAt,
  endsAt,
  isAllDay,
  origin: "Work",
  location: null,
  url: null,
});

describe("findNextEntry", () => {
  it("is the timed entry under way or starting next, never an all-day one", () => {
    const entries = [
      entry("holiday", "2026-10-25T00:00:00Z", "2026-10-26T00:00:00Z", true),
      entry("standup", "2026-10-25T09:30:00Z", "2026-10-25T09:45:00Z"),
      entry("review", "2026-10-25T14:00:00Z", "2026-10-25T15:00:00Z"),
    ];

    expect(findNextEntry(entries, new Date("2026-10-25T09:40:00Z"))?.id).toBe("standup");
    expect(findNextEntry(entries, new Date("2026-10-25T10:00:00Z"))?.id).toBe("review");
    expect(findNextEntry(entries, new Date("2026-10-25T16:00:00Z"))).toBeNull();
  });
});

import { describe, expect, it } from "vitest";

import { formatRelativeTime } from "./formatRelativeTime.ts";

const now = Date.parse("2026-10-25T12:00:00.000Z");

describe("formatRelativeTime", () => {
  it("counts recent times in minutes, hours and days", () => {
    expect(formatRelativeTime("2026-10-25T11:59:50.000Z", now)).toBe("just now");
    expect(formatRelativeTime("2026-10-25T11:58:00.000Z", now)).toBe("2 m ago");
    expect(formatRelativeTime("2026-10-25T09:00:00.000Z", now)).toBe("3 h ago");
    expect(formatRelativeTime("2026-10-20T12:00:00.000Z", now)).toBe("5 d ago");
  });

  it("shows the date for anything older than a week, and nothing for an unreadable time", () => {
    expect(formatRelativeTime("2026-09-01T12:00:00.000Z", now)).toContain("2026");
    expect(formatRelativeTime("not a time", now)).toBe("");
  });
});

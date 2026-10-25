import { describe, expect, it } from "vitest";

import { formatDuration } from "./formatDuration.ts";

const start = "2026-10-25T10:00:00.000Z";
const at = (iso: string): number => Date.parse(iso);

describe("formatDuration", () => {
  it("uses the largest two units", () => {
    expect(formatDuration(start, at("2026-10-25T10:00:42.000Z"))).toBe("42s");
    expect(formatDuration(start, at("2026-10-25T10:03:05.000Z"))).toBe("3m 05s");
    expect(formatDuration(start, at("2026-10-25T11:12:30.000Z"))).toBe("1h 12m");
  });

  it("is empty for an unreadable start", () => {
    expect(formatDuration("soon", at(start))).toBe("");
  });
});

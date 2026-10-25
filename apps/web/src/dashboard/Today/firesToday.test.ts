import { describe, expect, it } from "vitest";

import type { Trigger } from "../../api/apiTypes.ts";
import { firesToday } from "./firesToday.ts";

const trigger = (id: string, nextFireAt: string | null): Trigger => ({
  id,
  name: id,
  standardId: "task",
  projectId: "project-1",
  autonomy: "draft",
  promptTemplate: "",
  when: { kind: "schedule", cron: "0 9 * * *" },
  isEnabled: true,
  createdBy: "user-1",
  createdAt: "2026-10-01T00:00:00.000Z",
  lastFiredAt: null,
  description: "",
  nextFireAt,
  firingCount: 0,
});

describe("firesToday", () => {
  it("keeps the schedules due before midnight, soonest first", () => {
    const now = new Date(2026, 9, 25, 8, 0);
    const later = new Date(2026, 9, 25, 17, 0).toISOString();
    const sooner = new Date(2026, 9, 25, 9, 0).toISOString();
    const tomorrow = new Date(2026, 9, 26, 9, 0).toISOString();

    expect(firesToday([trigger("later", later), trigger("tomorrow", tomorrow), trigger("event", null), trigger("sooner", sooner)], now).map((due) => due.id)).toEqual([
      "sooner",
      "later",
    ]);
  });
});

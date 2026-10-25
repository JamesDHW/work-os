import { describe, expect, it } from "vitest";

import { describeCron } from "./describeCron.ts";

describe("describeCron", () => {
  it("reads the common shapes", () => {
    expect(describeCron("0 9 * * 1")).toBe("Every Monday at 09:00");
    expect(describeCron("30 8 * * *")).toBe("Every day at 08:30");
    expect(describeCron("0 9 * * 1-5")).toBe("Every weekday at 09:00");
    expect(describeCron("*/15 * * * *")).toBe("Every 15 minutes");
    expect(describeCron("5 * * * *")).toBe("Every hour at :05");
    expect(describeCron("*/5 * * * * *")).toBe("Every 5 seconds");
  });

  it("shows anything else as the cron itself", () => {
    expect(describeCron("0 9 1 * *")).toBe("Cron 0 9 1 * *");
    expect(describeCron("nonsense")).toBe("Cron nonsense");
  });
});

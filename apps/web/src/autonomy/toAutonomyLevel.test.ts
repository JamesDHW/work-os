import { describe, expect, it } from "vitest";

import { toAutonomyLevel } from "./toAutonomyLevel.ts";

describe("toAutonomyLevel", () => {
  it("accepts only known autonomy levels", () => {
    expect(toAutonomyLevel("trusted")).toBe("trusted");
    expect(toAutonomyLevel("reckless")).toBeUndefined();
  });
});

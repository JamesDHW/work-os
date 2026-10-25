import { describe, expect, it } from "vitest";

import { formatTokens } from "./formatTokens.ts";

describe("formatTokens", () => {
  it("abbreviates thousands and millions and shows nothing as a dash", () => {
    expect([0, 950, 12_345, 2_100_000].map(formatTokens)).toEqual(["—", "950", "12.3k", "2.1M"]);
  });
});

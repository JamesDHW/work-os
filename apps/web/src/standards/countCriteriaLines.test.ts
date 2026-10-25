import { describe, expect, it } from "vitest";

import { countCriteriaLines } from "./countCriteriaLines.ts";

describe("countCriteriaLines", () => {
  it("counts lines with text and ignores blank ones", () => {
    expect(countCriteriaLines("- one\n\n- two\n   \n- three\n")).toBe(3);
  });
});

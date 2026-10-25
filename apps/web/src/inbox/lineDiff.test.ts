import { describe, expect, it } from "vitest";

import { lineDiff, toUnifiedText } from "./lineDiff.ts";

describe("lineDiff", () => {
  it("keeps common lines and marks the rest", () => {
    const changes = lineDiff("- Short.\n- Cites sources.", "- Short.\n- Under 40 lines.\n- Cites sources.");

    expect(toUnifiedText(changes)).toBe("  - Short.\n+ - Under 40 lines.\n  - Cites sources.");
  });

  it("shows a replaced line as removed then added", () => {
    expect(lineDiff("a\nb", "a\nc").map((change) => change.kind)).toEqual(["same", "removed", "added"]);
  });
});

import { describe, expect, it } from "vitest";

import { removeCatchAllOptions } from "./removeCatchAllOptions.ts";

describe("removeCatchAllOptions", () => {
  it("drops options that only invite a free answer", () => {
    expect(removeCatchAllOptions(["A report", "Something else — tell me what output and who consumes it", "Other", "None of the above"])).toEqual(["A report"]);
  });

  it("keeps real options, trimmed, including ones that merely mention other things", () => {
    expect(removeCatchAllOptions([" Notes for others ", "Slides", ""])).toEqual(["Notes for others", "Slides"]);
  });
});

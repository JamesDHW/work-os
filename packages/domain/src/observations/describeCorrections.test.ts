import { describe, expect, it } from "vitest";

import { describeCorrections } from "./describeCorrections.ts";

describe("describeCorrections", () => {
  it("lists only the fields the person changed", () => {
    expect(describeCorrections({ body: "Thanks!", number: 7 }, { body: "Thanks, I will look today.", number: 7 })).toEqual([{ field: "body", before: "Thanks!", after: "Thanks, I will look today." }]);
    expect(describeCorrections({ body: "Same" }, { body: "Same" })).toEqual([]);
  });
});

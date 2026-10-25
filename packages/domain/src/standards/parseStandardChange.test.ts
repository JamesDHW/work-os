import { describe, expect, it } from "vitest";

import { parseStandardChange } from "./parseStandardChange.ts";

describe("parseStandardChange", () => {
  it("reads the hypothesis and cited observations workos.standard.save writes", () => {
    const message = "Ask for the ticket first (task)\n\nHypothesis: Runs start without the ticket and guess.\n\nCites observations: o1, o2\n";

    expect(parseStandardChange("abc", "2026-10-25T10:00:00Z", message)).toEqual({
      revision: "abc",
      savedAt: "2026-10-25T10:00:00Z",
      summary: "Ask for the ticket first (task)",
      hypothesis: "Runs start without the ticket and guess.",
      citedObservationIds: ["o1", "o2"],
    });
  });

  it("leaves both empty for an ordinary save", () => {
    expect(parseStandardChange("abc", "t", "Update a standard (task)")).toMatchObject({ hypothesis: "", citedObservationIds: [] });
  });
});

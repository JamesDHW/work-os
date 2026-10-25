import { describe, expect, it } from "vitest";

import { composeSummaryPrompt, limitSummary } from "./composeSummaryPrompt.ts";

describe("composeSummaryPrompt", () => {
  it("starts with the instruction the scripted model matches, then the old summary and the run", () => {
    const prompt = composeSummaryPrompt("Demo", null, { standardId: "task", prompt: "Write hello.txt", summary: "Wrote hello.txt" });

    expect(prompt.split("\n")[0]).toBe("Update the project summary of Demo.");
    expect(prompt).toContain("(none yet)");
    expect(prompt).toContain("It reported: Wrote hello.txt");
  });

  it("holds the summary to forty lines", () => {
    expect(limitSummary(Array.from({ length: 50 }, (_, index) => `line ${index}`).join("\n")).split("\n")).toHaveLength(40);
  });
});

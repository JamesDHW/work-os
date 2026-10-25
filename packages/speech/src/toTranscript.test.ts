import { describe, expect, it } from "vitest";

import { toTranscript } from "./toTranscript.ts";

describe("toTranscript", () => {
  it("reads the text and the timed chunks Whisper returns", () => {
    const output = { text: " Hello there. Write it.", chunks: [{ timestamp: [0, 1.2], text: " Hello there." }, { timestamp: [1.2, null], text: " Write it." }] };

    expect(toTranscript(output)).toEqual({ text: "Hello there. Write it.", segments: [{ start: 0, end: 1.2, text: "Hello there." }, { start: 1.2, end: 1.2, text: "Write it." }] });
  });

  it("joins several outputs and ignores what it cannot read", () => {
    expect(toTranscript([{ text: "One." }, { text: "Two.", chunks: [{ timestamp: "x" }] }, null])).toEqual({ text: "One. Two.", segments: [] });
  });
});

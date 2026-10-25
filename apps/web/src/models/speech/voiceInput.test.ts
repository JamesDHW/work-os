import { describe, expect, it } from "vitest";

import { parseServerSentEvents } from "./parseServerSentEvents.ts";
import { createRecording } from "./recording.state.ts";
import { splitForRequests } from "./splitForRequests.ts";
import { SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

describe("voice input (D78)", () => {
  it("joins the microphone's blocks in order", () => {
    const recording = createRecording();
    recording.append(Float32Array.from([1, 2]));
    recording.append(Float32Array.from([3]));

    expect([...recording.samples()]).toEqual([1, 2, 3]);
  });

  it("splits a long recording into 60-second requests", () => {
    const parts = splitForRequests(new Float32Array(SPEECH_SAMPLE_RATE * 130));

    expect(parts.map((part) => part.length / SPEECH_SAMPLE_RATE)).toEqual([60, 60, 10]);
    expect(splitForRequests(new Float32Array(0))).toHaveLength(1);
  });

  it("reads server-sent events across stream parts", () => {
    const first = parseServerSentEvents('event: partial\ndata: {"text":"Wri"}\n\nevent: partial\ndata: {"te');
    expect(first.events).toEqual([{ event: "partial", payload: '{"text":"Wri"}' }]);

    const second = parseServerSentEvents(`${first.rest}xt":"Write"}\n\nevent: final\ndata: {"text":"Write it"}\n\n`);
    expect(second.events.map((event) => event.event)).toEqual(["partial", "final"]);
    expect(second.rest).toBe("");
  });
});

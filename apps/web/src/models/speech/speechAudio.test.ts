import { describe, expect, it } from "vitest";

import { encodeWav } from "./encodeWav.ts";
import { lastSeconds } from "./lastSeconds.ts";
import { resampleTo16k } from "./resampleTo16k.ts";
import { SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

describe("speech audio (D78)", () => {
  it("frames 16 kHz mono 16-bit PCM as WAV", () => {
    const wav = encodeWav(Float32Array.from([0, 0.5, -1, 2]));
    const view = new DataView(wav.buffer);

    expect(new TextDecoder().decode(wav.subarray(0, 4))).toBe("RIFF");
    expect(new TextDecoder().decode(wav.subarray(8, 16))).toBe("WAVEfmt ");
    expect(view.getUint32(24, true)).toBe(SPEECH_SAMPLE_RATE);
    expect(view.getUint32(40, true)).toBe(8);
    expect([0, 1, 2, 3].map((index) => view.getInt16(44 + index * 2, true))).toEqual([0, 16_384, -32_767, 32_767]);
  });

  it("resamples 48 kHz to 16 kHz, keeping the signal", () => {
    const tone = Float32Array.from({ length: 48_000 }, (_, index) => Math.sin((2 * Math.PI * 440 * index) / 48_000));
    const resampled = resampleTo16k(tone, 48_000);

    expect(resampled).toHaveLength(16_000);
    expect(resampled[40] ?? 0).toBeCloseTo(Math.sin((2 * Math.PI * 440 * 121) / 48_000), 1);
    expect(resampleTo16k(tone, SPEECH_SAMPLE_RATE)).toBe(tone);
  });

  it("keeps the last seconds of a recording", () => {
    const recording = new Float32Array(SPEECH_SAMPLE_RATE * 3).map((_, index) => index);
    const tail = lastSeconds(recording, 1);
    expect(tail).toHaveLength(SPEECH_SAMPLE_RATE);
    expect(tail[0]).toBe(SPEECH_SAMPLE_RATE * 2);
  });
});

import { describe, expect, it } from "vitest";

import { WorkOsError } from "@work-os/shared/WorkOsError";

import { decodeWav } from "./decodeWav.ts";
import { MAX_SPEECH_SECONDS, SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

// A WAV file as the composer frames it (apps/web/src/models/speech/encodeWav.ts).
const wavOf = (samples: readonly number[], sampleRate = SPEECH_SAMPLE_RATE): Uint8Array => {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode("RIFF"), 0);
  view.setUint32(4, bytes.byteLength - 8, true);
  bytes.set(new TextEncoder().encode("WAVEfmt "), 8);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint16(34, 16, true);
  bytes.set(new TextEncoder().encode("data"), 36);
  view.setUint32(40, samples.length * 2, true);
  new Int16Array(bytes.buffer, 44, samples.length).set(samples);
  return bytes;
};

describe("decodeWav (D78)", () => {
  it("decodes 16 kHz mono 16-bit PCM to samples in [-1, 1)", () => {
    const decoded = decodeWav(wavOf([0, 16_384, -32_768]));
    if (decoded instanceof WorkOsError) return expect.unreachable(decoded.message);

    expect([...decoded]).toEqual([0, 0.5, -1]);
  });

  it("refuses audio that is not a WAV file, or too long for one request", () => {
    expect(decodeWav(new TextEncoder().encode("not audio at all"))).toBeInstanceOf(WorkOsError);
    expect(decodeWav(wavOf(Array.from({ length: SPEECH_SAMPLE_RATE * MAX_SPEECH_SECONDS + 1 }, () => 0)))).toBeInstanceOf(WorkOsError);
  });

  it("refuses another sample rate", () => {
    expect(decodeWav(wavOf([0, 0], 44_100))).toBeInstanceOf(WorkOsError);
  });
});

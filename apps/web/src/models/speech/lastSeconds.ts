import { SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

/** The most recent `seconds` of 16 kHz audio: what the composer sends for interim text while a long recording goes on. */
export const lastSeconds = (samples: Float32Array, seconds: number): Float32Array => samples.subarray(Math.max(0, samples.length - seconds * SPEECH_SAMPLE_RATE));

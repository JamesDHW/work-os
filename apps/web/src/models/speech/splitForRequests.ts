import { MAX_SPEECH_SECONDS, SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

/** A recording longer than one request takes, in 60-second parts sent one after another (D78). */
export const splitForRequests = (samples: Float32Array): readonly Float32Array[] => {
  const size = MAX_SPEECH_SECONDS * SPEECH_SAMPLE_RATE;
  const count = Math.max(1, Math.ceil(samples.length / size));
  return Array.from({ length: count }, (_, index) => samples.subarray(index * size, (index + 1) * size));
};

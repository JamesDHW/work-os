import { SPEECH_SAMPLE_RATE } from "./speech.constants.ts";

/**
 * Linear resampling of mono samples to 16 kHz. Microphones record at 44.1 or 48 kHz; Whisper's own feature
 * extractor low-passes far below the new Nyquist frequency, so averaging each window is enough of a filter.
 */
export const resampleTo16k = (samples: Float32Array, sampleRate: number): Float32Array => {
  if (sampleRate === SPEECH_SAMPLE_RATE) return samples;

  const ratio = sampleRate / SPEECH_SAMPLE_RATE;
  const length = Math.floor(samples.length / ratio);
  return Float32Array.from({ length }, (_, index) => {
    const start = Math.floor(index * ratio);
    const end = Math.max(start + 1, Math.floor((index + 1) * ratio));
    const window = samples.subarray(start, Math.min(end, samples.length));
    return window.reduce((total, sample) => total + sample, 0) / window.length;
  });
};

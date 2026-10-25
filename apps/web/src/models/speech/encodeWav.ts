import { PCM16_SCALE, SPEECH_BITS_PER_SAMPLE, SPEECH_SAMPLE_RATE, WAV_HEADER_BYTES, WAV_PCM_FORMAT } from "./speech.constants.ts";

const toPcm16 = (sample: number): number => Math.round(Math.max(-1, Math.min(1, sample)) * (PCM16_SCALE - 1));

/** Samples in [-1, 1] at 16 kHz to a mono 16-bit PCM WAV file, the form the server's transcriber takes (D78). */
export const encodeWav = (samples: Float32Array): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(WAV_HEADER_BYTES + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const encoder = new TextEncoder();
  bytes.set(encoder.encode("RIFF"), 0);
  view.setUint32(4, bytes.byteLength - 8, true);
  bytes.set(encoder.encode("WAVEfmt "), 8);
  view.setUint32(16, 16, true);
  view.setUint16(20, WAV_PCM_FORMAT, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SPEECH_SAMPLE_RATE, true);
  view.setUint32(28, SPEECH_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, SPEECH_BITS_PER_SAMPLE, true);
  bytes.set(encoder.encode("data"), 36);
  view.setUint32(40, samples.length * 2, true);
  // Every browser work-os supports is little-endian, as WAV is.
  new Int16Array(bytes.buffer, WAV_HEADER_BYTES, samples.length).set(Int16Array.from(samples, toPcm16));
  return bytes;
};

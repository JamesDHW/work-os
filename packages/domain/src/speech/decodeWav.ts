import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import { CHUNK_HEADER_BYTES, MAX_SPEECH_SECONDS, PCM16_SCALE, RIFF_HEADER_BYTES, SPEECH_BITS_PER_SAMPLE, SPEECH_SAMPLE_RATE, WAV_PCM_FORMAT } from "./speech.constants.ts";

type WavChunk = { readonly id: string; readonly offset: number; readonly size: number };


const readTag = (view: DataView, offset: number): string =>
  String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));

// The chunks after the RIFF header, in order; a truncated last chunk ends the list.
const readChunks = (view: DataView, offset: number): readonly WavChunk[] => {
  if (offset + CHUNK_HEADER_BYTES > view.byteLength) return [];

  const chunk = { id: readTag(view, offset), offset: offset + CHUNK_HEADER_BYTES, size: view.getUint32(offset + 4, true) };
  const next = chunk.offset + chunk.size + (chunk.size % 2);
  return [chunk, ...readChunks(view, next)];
};

const isRiffWave = (view: DataView): boolean => view.byteLength >= RIFF_HEADER_BYTES && readTag(view, 0) === "RIFF" && readTag(view, 8) === "WAVE";

const isWhisperFormat = (view: DataView, format: WavChunk): boolean =>
  view.getUint16(format.offset, true) === WAV_PCM_FORMAT &&
  view.getUint16(format.offset + 2, true) === 1 &&
  view.getUint32(format.offset + 4, true) === SPEECH_SAMPLE_RATE &&
  view.getUint16(format.offset + 14, true) === SPEECH_BITS_PER_SAMPLE;

/** 16 kHz mono 16-bit PCM WAV to the samples Whisper takes, in [-1, 1); anything else is refused (D78). */
export const decodeWav = (bytes: Uint8Array): Float32Array | InvalidRequestError => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (!isRiffWave(view)) return new InvalidRequestError("The audio is not a WAV file.");

  const chunks = readChunks(view, RIFF_HEADER_BYTES);
  const format = chunks.find((chunk) => chunk.id === "fmt ");
  const samples = chunks.find((chunk) => chunk.id === "data");
  if (format === undefined) return new InvalidRequestError("The WAV file has no format chunk.");
  if (samples === undefined) return new InvalidRequestError("The WAV file has no samples.");
  if (!isWhisperFormat(view, format)) return new InvalidRequestError("The audio must be 16 kHz mono 16-bit PCM.");

  const sampleCount = Math.floor(Math.min(samples.size, view.byteLength - samples.offset) / 2);
  if (sampleCount > SPEECH_SAMPLE_RATE * MAX_SPEECH_SECONDS) return new InvalidRequestError(`Send at most ${String(MAX_SPEECH_SECONDS)} seconds of audio at a time.`);
  return Float32Array.from({ length: sampleCount }, (_, index) => view.getInt16(samples.offset + index * 2, true) / PCM16_SCALE);
};

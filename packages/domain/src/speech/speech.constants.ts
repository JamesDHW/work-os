/** Whisper's input (D78): 16 kHz mono, 16-bit PCM in a WAV file. */
export const SPEECH_SAMPLE_RATE = 16_000;
export const SPEECH_BITS_PER_SAMPLE = 16;
/** One request carries at most this much audio; the composer sends a longer recording in parts. */
export const MAX_SPEECH_SECONDS = 60;
export const WAV_PCM_FORMAT = 1;
export const PCM16_SCALE = 32_768;
export const RIFF_HEADER_BYTES = 12;
export const CHUNK_HEADER_BYTES = 8;

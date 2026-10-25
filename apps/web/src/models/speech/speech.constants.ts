/** What the server's transcriber takes (D78): 16 kHz mono, 16-bit PCM in a WAV file, at most 60 seconds a request. */
export const SPEECH_SAMPLE_RATE = 16_000;
export const SPEECH_BITS_PER_SAMPLE = 16;
export const MAX_SPEECH_SECONDS = 60;
export const WAV_PCM_FORMAT = 1;
export const PCM16_SCALE = 32_768;
export const WAV_HEADER_BYTES = 44;
/** Interim text is asked for every this often while recording. */
export const INTERIM_INTERVAL_MS = 5_000;
/** Holding the mic button this long makes it push-to-talk; a shorter press toggles. */
export const PUSH_TO_TALK_MS = 300;
/** The AudioWorklet module in public/ and the processor it registers. */
export const CAPTURE_PROCESSOR_URL = "/audio/capture-processor.js";
export const CAPTURE_PROCESSOR_NAME = "work-os-capture";
export const TRANSCRIBE_URL = "/api/speech/transcribe";
/** Interim text needs at least this much audio to be worth asking for. */
export const MIN_INTERIM_SECONDS = 1;

import type { SpeechFetchState } from "@work-os/core/speech/SpeechModel";

/**
 * D78: the Whisper model work-os transcribes with, fetched once into the profile. whisper-base, quantized (q8), is
 * about 80 MB and fast enough on a laptop CPU; whisper-small is the next step if base proves too inaccurate on the
 * Mac. Sizes and hashes are filled in from the first fetch on the Mac (`work-os models fetch-speech` prints them);
 * until then a file is checked against the size the server sends.
 */
export const SPEECH_MODEL_ID = "onnx-community/whisper-base";
export const SPEECH_MODEL_REVISION = "main";
export const SPEECH_MODEL_DTYPE = "q8";

export type SpeechModelFile = {
  readonly path: string;
  readonly bytes: number | null;
  readonly sha256: string | null;
};

export const SPEECH_MODEL_FILES: readonly SpeechModelFile[] = [
  { path: "config.json", bytes: null, sha256: null },
  { path: "generation_config.json", bytes: null, sha256: null },
  { path: "preprocessor_config.json", bytes: null, sha256: null },
  { path: "tokenizer.json", bytes: null, sha256: null },
  { path: "tokenizer_config.json", bytes: null, sha256: null },
  { path: "onnx/encoder_model_quantized.onnx", bytes: null, sha256: null },
  { path: "onnx/decoder_model_merged_quantized.onnx", bytes: null, sha256: null },
];

export const IDLE_FETCH: SpeechFetchState = { status: "idle" };

export const HUGGING_FACE_URL = "https://huggingface.co";
/** The loaded model is dropped after this long without a request. */
export const KEEP_WARM_MILLISECONDS = 10 * 60_000;
export const PARTIAL_FILE_SUFFIX = ".part";
/** Written beside the files after a fetch: each file's size and SHA-256, to record in SPEECH_MODEL_FILES. */
export const FETCHED_MANIFEST_FILE = "fetched.json";

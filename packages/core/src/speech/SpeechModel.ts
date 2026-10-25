import type { SpeechTranscript } from "@work-os/domain/speech/SpeechTranscript";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type SpeechModelStatus = {
  /** The model's Hugging Face id, as fetched (D78). */
  readonly model: string;
  readonly directory: string;
  readonly isReady: boolean;
  readonly missingFiles: readonly string[];
  readonly fetch: SpeechFetchState;
};

export type SpeechFetchState =
  | { readonly status: "idle" }
  | { readonly status: "fetching"; readonly receivedBytes: number; readonly file: string }
  | { readonly status: "failed"; readonly message: string };

/** On-device transcription (D78); a seam (packages/speech) implements it with Whisper, tests with a script. */
export type SpeechModel = {
  readonly readStatus: () => Promise<SpeechModelStatus>;
  /** Starts fetching the model files over the server's own network, unless they are there or already coming. */
  readonly startFetch: () => SpeechModelStatus["fetch"];
  /** 16 kHz mono samples to text; `onPartial` gets the text so far as the model decodes. */
  readonly transcribe: (samples: Float32Array, onPartial: (text: string) => void) => Promise<SpeechTranscript | WorkOsError>;
};

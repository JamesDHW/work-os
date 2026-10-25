import { decodeWav } from "@work-os/domain/speech/decodeWav";
import type { SpeechTranscript } from "@work-os/domain/speech/SpeechTranscript";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SpeechModel } from "./SpeechModel.ts";

export type TranscribeSpeech = (wav: Uint8Array, onPartial: (text: string) => void) => Promise<SpeechTranscript | WorkOsError>;

/** D78: a WAV recording from the composer to text, on this server only; refused until the model has been fetched. */
export const createTranscribeSpeech = (speechModel: SpeechModel): TranscribeSpeech => {
  return async (wav, onPartial) => {
    const samples = decodeWav(wav);
    if (samples instanceof WorkOsError) return samples;

    const status = await speechModel.readStatus();
    if (!status.isReady) return new InvalidRequestError("The speech model is not fetched yet. Fetch it in Settings → Models, or run `work-os models fetch-speech`.");
    return speechModel.transcribe(samples, onPartial);
  };
};

import type { SpeechTranscript } from "@work-os/domain/speech/SpeechTranscript";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { SPEECH_MODEL_DTYPE, SPEECH_MODEL_ID } from "./speech.constants.ts";
import { createHeardText } from "./heardText.state.ts";
import { toTranscript } from "./toTranscript.ts";

export type LoadedWhisper = {
  readonly transcribe: (samples: Float32Array, onPartial: (text: string) => void) => Promise<SpeechTranscript | WorkOsError>;
  readonly dispose: () => Promise<void>;
};


/**
 * Whisper on onnxruntime-node from the local files only (D78): remote models are off, so nothing leaves the server.
 * The library is imported when first needed, so a server that never transcribes never loads the native runtime.
 */
export const loadWhisper = async (directory: string): Promise<LoadedWhisper | WorkOsError> =>
  tryCatchAsync(async () => {
    const transformers = await import("@huggingface/transformers");
    transformers.env.allowRemoteModels = false;
    transformers.env.allowLocalModels = true;
    transformers.env.localModelPath = directory;
    transformers.env.useFSCache = false;
    const asr = await transformers.pipeline("automatic-speech-recognition", SPEECH_MODEL_ID, { dtype: SPEECH_MODEL_DTYPE, device: "cpu", local_files_only: true });
    const { tokenizer } = asr;
    if (!(tokenizer instanceof transformers.WhisperTokenizer)) return new WorkOsError(`${SPEECH_MODEL_ID} did not load a Whisper tokenizer.`);

    return {
      transcribe: async (samples, onPartial) =>
        tryCatchAsync(async () => {
          const heard = createHeardText(onPartial);
          const streamer = new transformers.WhisperTextStreamer(tokenizer, { skip_prompt: true, callback_function: heard.add });
          const output: unknown = await asr(samples, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5, streamer });
          return toTranscript(output);
        }),
      dispose: async () => asr.dispose(),
    };
  });

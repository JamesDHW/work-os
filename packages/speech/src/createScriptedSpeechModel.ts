import type { SpeechModel } from "@work-os/core/speech/SpeechModel";

import { SPEECH_MODEL_ID } from "./speech.constants.ts";

/**
 * The fake transcriber of the tests and the e2e run (WORK_OS_SPEECH=scripted:<text>): whatever the audio, it hears
 * `text`, word by word. It is never used unless configured, and there is no fallback to it.
 */
export const createScriptedSpeechModel = (text: string): SpeechModel => ({
  readStatus: async () => ({ model: `${SPEECH_MODEL_ID} (scripted)`, directory: "", isReady: true, missingFiles: [], fetch: { status: "idle" } }),
  startFetch: () => ({ status: "idle" }),
  transcribe: async (samples, onPartial) => {
    const words = text.split(" ");
    words.map((_, index) => onPartial(words.slice(0, index + 1).join(" ")));
    const seconds = samples.length / 16_000;
    return { text, segments: [{ start: 0, end: seconds, text }] };
  },
});

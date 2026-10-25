import type { ServerConfig } from "@work-os/config/ServerConfig";
import type { SpeechModel } from "@work-os/core/speech/SpeechModel";
import { createScriptedSpeechModel } from "@work-os/speech/createScriptedSpeechModel";
import { createWhisperSpeechModel } from "@work-os/speech/whisperSpeechModel.state";

/** D78: Whisper from the data folder; the scripted transcriber only when a test configures one. */
export const openSpeechModel = (config: Pick<ServerConfig, "speechDirectory" | "scriptedSpeech">): SpeechModel => {
  if (config.scriptedSpeech !== null) return createScriptedSpeechModel(config.scriptedSpeech);
  return createWhisperSpeechModel({ directory: config.speechDirectory, fetchUrl: fetch });
};

import type { SpeechFetchState, SpeechModel } from "@work-os/core/speech/SpeechModel";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { fetchSpeechModel } from "./fetchSpeechModel.ts";
import { listMissingFiles } from "./listMissingFiles.ts";
import { loadWhisper, type LoadedWhisper } from "./loadWhisper.ts";
import { IDLE_FETCH, KEEP_WARM_MILLISECONDS, SPEECH_MODEL_ID } from "./speech.constants.ts";

export type WhisperSpeechModelOptions = {
  /** `<profile data>/models/speech`; a desktop build can point it at files shipped beside the binary. */
  readonly directory: string;
  readonly fetchUrl: typeof fetch;
};

type Loading = Promise<LoadedWhisper | WorkOsError>;

const isLoaded = (loaded: LoadedWhisper | WorkOsError | undefined): loaded is LoadedWhisper => loaded !== undefined && !(loaded instanceof WorkOsError);

/** D78: Whisper loaded on first use and kept warm for ten minutes after the last request; one fetch at a time. */
export const createWhisperSpeechModel = (options: WhisperSpeechModelOptions): SpeechModel => {
  const loading = new Map<"model", Loading>();
  const idleTimers = new Map<"model", ReturnType<typeof setTimeout>>();
  const fetches = new Map<"fetch", SpeechFetchState>();

  const unload = async (): Promise<undefined> => {
    const loaded = await loading.get("model");
    loading.delete("model");
    if (isLoaded(loaded)) {
      await loaded.dispose();
    }
    return undefined;
  };
  const keepWarm = (): undefined => {
    clearTimeout(idleTimers.get("model"));
    const timer = setTimeout(() => void unload(), KEEP_WARM_MILLISECONDS);
    timer.unref();
    idleTimers.set("model", timer);
    return undefined;
  };
  const load = (): Loading => {
    const started = loadWhisper(options.directory);
    loading.set("model", started);
    return started;
  };
  const runFetch = async (): Promise<undefined> => {
    const fetched = await fetchSpeechModel(options.directory, options.fetchUrl, (file, receivedBytes) => fetches.set("fetch", { status: "fetching", file, receivedBytes }));
    fetches.set("fetch", fetched instanceof WorkOsError ? { status: "failed", message: fetched.message } : IDLE_FETCH);
    return undefined;
  };

  return {
    readStatus: async () => {
      const missingFiles = await listMissingFiles(options.directory);
      return { model: SPEECH_MODEL_ID, directory: options.directory, isReady: missingFiles.length === 0, missingFiles, fetch: fetches.get("fetch") ?? IDLE_FETCH };
    },
    startFetch: () => {
      const current = fetches.get("fetch") ?? IDLE_FETCH;
      if (current.status === "fetching") return current;

      const started: SpeechFetchState = { status: "fetching", file: "", receivedBytes: 0 };
      fetches.set("fetch", started);
      void runFetch();
      return started;
    },
    transcribe: async (samples, onPartial) => {
      const loaded = await (loading.get("model") ?? load());
      if (loaded instanceof WorkOsError) {
        loading.delete("model");
        return loaded;
      }
      keepWarm();
      return loaded.transcribe(samples, onPartial);
    },
  };
};

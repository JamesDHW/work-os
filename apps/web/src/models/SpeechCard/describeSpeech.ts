import type { SpeechStatus } from "#web/api/apiTypes.ts";
import { BYTES_PER_MEGABYTE } from "./speechCard.constants.ts";

/** One line on where voice input stands (D78). */
export const describeSpeech = (speech: SpeechStatus): string => {
  const { fetch } = speech;
  switch (fetch.status) {
    case "fetching":
      return fetch.file.length === 0 ? "Starting the download…" : `Downloading ${fetch.file}: ${(fetch.receivedBytes / BYTES_PER_MEGABYTE).toFixed(1)} MB`;
    case "failed":
      return `The download stopped: ${fetch.message} Fetch again to resume.`;
    case "idle":
      return speech.isReady ? `On. ${speech.model} transcribes on this server; audio never leaves it.` : "Off. The speech model is not on this server yet.";
    default:
      return fetch satisfies never;
  }
};

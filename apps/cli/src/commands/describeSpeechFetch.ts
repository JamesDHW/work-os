import { BYTES_PER_MEGABYTE } from "../cli.constants.ts";

/** One progress line of the speech model fetch: the file and how much of it has arrived. */
export const describeSpeechFetch = (file: string, receivedBytes: number): string => {
  if (file.length === 0) return "Starting…";
  return `${file}: ${(receivedBytes / BYTES_PER_MEGABYTE).toFixed(1)} MB`;
};

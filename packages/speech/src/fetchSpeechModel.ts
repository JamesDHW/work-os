import { writeFile } from "node:fs/promises";

import { WorkOsError } from "@work-os/shared/WorkOsError";

import { downloadModelFile, type FetchedFile } from "./downloadModelFile.ts";
import { modelFilePath } from "./modelFilePath.ts";
import { FETCHED_MANIFEST_FILE, SPEECH_MODEL_FILES } from "./speech.constants.ts";

export type FetchProgress = (file: string, receivedBytes: number) => void;

/** Every model file in turn (D78); the sizes and hashes that arrived are written to fetched.json beside them. */
export const fetchSpeechModel = async (directory: string, fetchUrl: typeof fetch, onProgress: FetchProgress): Promise<readonly FetchedFile[] | WorkOsError> => {
  const fetched = new Map<string, FetchedFile>();
  for (const file of SPEECH_MODEL_FILES) {
    const downloaded = await downloadModelFile({ directory, file, fetchUrl, onProgress: (receivedBytes) => onProgress(file.path, receivedBytes) });
    if (downloaded instanceof WorkOsError) return downloaded;
    fetched.set(file.path, downloaded);
  }

  const files = [...fetched.values()];
  await writeFile(modelFilePath(directory, FETCHED_MANIFEST_FILE), `${JSON.stringify(files, null, 2)}\n`);
  return files;
};

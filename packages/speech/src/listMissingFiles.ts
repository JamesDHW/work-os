import { stat } from "node:fs/promises";

import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { modelFilePath } from "./modelFilePath.ts";
import { SPEECH_MODEL_FILES, type SpeechModelFile } from "./speech.constants.ts";

const isPresent = async (directory: string, file: SpeechModelFile): Promise<boolean> => {
  const stats = await tryCatchAsync(() => stat(modelFilePath(directory, file.path)));
  if (stats instanceof WorkOsError) return false;
  return file.bytes === null || stats.size === file.bytes;
};

/** The model files not yet in the directory, or of another size than recorded. */
export const listMissingFiles = async (directory: string): Promise<readonly string[]> => {
  const present = await Promise.all(SPEECH_MODEL_FILES.map(async (file) => isPresent(directory, file)));
  return SPEECH_MODEL_FILES.filter((_, index) => present[index] !== true).map((file) => file.path);
};

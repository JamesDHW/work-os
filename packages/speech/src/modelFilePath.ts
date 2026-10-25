import path from "node:path";

import { SPEECH_MODEL_ID } from "./speech.constants.ts";

/** Where transformers.js looks for a file with `localModelPath` set to the speech directory: `<directory>/<model id>/<file>`. */
export const modelFilePath = (directory: string, file: string): string => path.join(directory, SPEECH_MODEL_ID, file);

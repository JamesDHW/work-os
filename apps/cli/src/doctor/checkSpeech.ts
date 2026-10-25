import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ServerSession } from "../server/openServerSession.ts";
import { toResult } from "../work/toResult.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";

/** D78: the speech model is optional, so a missing one only warns, with the command that fetches it. */
export const checkSpeech = async (session: ServerSession): Promise<DoctorCheck> => {
  const status = toResult(await session.client.GET("/api/speech"));
  if (status instanceof WorkOsError) return { name: "Speech model", status: "warn", detail: status.message };
  if (status.isReady) return { name: "Speech model", status: "ok", detail: `${status.model} in ${status.directory}` };
  return { name: "Speech model", status: "warn", detail: `missing (${status.missingFiles.length} files); run work-os models fetch-speech to enable the microphone` };
};

import { CapturedFailure } from "#web/api/captureResult.ts";
import { requestTranscript } from "./requestTranscript.ts";
import { splitForRequests } from "./splitForRequests.ts";

const transcribeParts = async (parts: readonly Float32Array[], heard: string, onPartial: (text: string) => void): Promise<string | CapturedFailure> => {
  const [part, ...rest] = parts;
  if (part === undefined) return heard;

  const text = await requestTranscript(part, (partial) => onPartial(`${heard} ${partial}`.trim()));
  if (text instanceof CapturedFailure) return text;
  return transcribeParts(rest, `${heard} ${text}`.trim(), onPartial);
};

/** A whole recording, 60 seconds a request in order, joined (D78). */
export const transcribeRecording = async (samples: Float32Array, onPartial: (text: string) => void): Promise<string | CapturedFailure> =>
  transcribeParts(splitForRequests(samples), "", onPartial);

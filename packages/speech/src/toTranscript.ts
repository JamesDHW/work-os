import type { SpeechSegment, SpeechTranscript } from "@work-os/domain/speech/SpeechTranscript";

type Fields = Readonly<Record<string, unknown>>;

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null;

const readText = (value: unknown): string => {
  if (!isFields(value)) return "";
  const text = value["text"];
  return typeof text === "string" ? text : "";
};

const toSegment = (chunk: unknown): readonly SpeechSegment[] => {
  if (!isFields(chunk)) return [];
  const timestamp: unknown = chunk["timestamp"];
  if (!Array.isArray(timestamp)) return [];

  const [start, end] = timestamp.map((time: unknown) => time);
  if (typeof start !== "number") return [];
  return [{ start, end: typeof end === "number" ? end : start, text: readText(chunk).trim() }];
};

const readChunks = (part: unknown): readonly unknown[] => {
  if (!isFields(part)) return [];
  const chunks = part["chunks"];
  return Array.isArray(chunks) ? chunks : [];
};

/** The pipeline's output (one object, or one per audio input) as text and timed segments. */
export const toTranscript = (output: unknown): SpeechTranscript => {
  const parts: readonly unknown[] = Array.isArray(output) ? output : [output];
  return { text: parts.map(readText).join(" ").trim(), segments: parts.flatMap(readChunks).flatMap(toSegment) };
};

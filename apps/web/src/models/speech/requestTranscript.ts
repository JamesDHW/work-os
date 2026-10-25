import { captureResult, CapturedFailure } from "#web/api/captureResult.ts";
import { parseJson } from "#web/api/parseJson.ts";
import { encodeWav } from "./encodeWav.ts";
import { parseServerSentEvents, type ServerSentEvent } from "./parseServerSentEvents.ts";
import { TRANSCRIBE_URL } from "./speech.constants.ts";

const isFields = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null;

const readStringField = (payload: string, field: string): string | null => {
  const parsed = parseJson(payload);
  if (!isFields(parsed)) return null;
  const value = parsed[field];
  return typeof value === "string" ? value : null;
};

const readText = (payload: string): string => readStringField(payload, "text") ?? "";

const readMessage = (payload: string): string => readStringField(payload, "message") ?? "The server could not transcribe the recording.";

type Outcome = { readonly text: string | null; readonly failure: string | null };

const applyEvent = (outcome: Outcome, event: ServerSentEvent, onPartial: (text: string) => void): Outcome => {
  switch (event.event) {
    case "partial":
      onPartial(readText(event.payload));
      return outcome;
    case "final":
      return { ...outcome, text: readText(event.payload) };
    case "failed":
      return { ...outcome, failure: readMessage(event.payload) };
    default:
      return outcome;
  }
};

const applyEvents = (outcome: Outcome, events: readonly ServerSentEvent[], onPartial: (text: string) => void): Outcome => {
  const [first, ...rest] = events;
  if (first === undefined) return outcome;
  return applyEvents(applyEvent(outcome, first, onPartial), rest, onPartial);
};

const readStream = async (reader: ReadableStreamDefaultReader<string>, buffered: string, outcome: Outcome, onPartial: (text: string) => void): Promise<Outcome> => {
  const { done, value } = await reader.read();
  const parsed = parseServerSentEvents(`${buffered}${value ?? ""}`);
  const next = applyEvents(outcome, parsed.events, onPartial);
  return done ? next : readStream(reader, parsed.rest, next, onPartial);
};

/** One request's audio to text through the server's own transcriber; `onPartial` gets the text as it decodes. */
export const requestTranscript = async (samples: Float32Array, onPartial: (text: string) => void): Promise<string | CapturedFailure> => {
  const form = new FormData();
  form.set("audio", new Blob([encodeWav(samples)], { type: "audio/wav" }), "speech.wav");
  const outcome = await captureResult(async () => {
    const response = await fetch(TRANSCRIBE_URL, { method: "POST", body: form, credentials: "same-origin" });
    if (!response.ok) return { text: null, failure: `The server answered ${String(response.status)}.` };
    if (response.body === null) return { text: null, failure: "The server sent nothing back." };
    return readStream(response.body.pipeThrough(new TextDecoderStream()).getReader(), "", { text: null, failure: null }, onPartial);
  });
  if (outcome instanceof CapturedFailure) return outcome;
  if (outcome.failure !== null) return new CapturedFailure(outcome.failure);
  return outcome.text ?? "";
};

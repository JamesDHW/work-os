import { parseJson } from "#web/api/parseJson.ts";
import { SERVER_EVENT_KINDS } from "./shell.constants.ts";

export type ServerEventKind = (typeof SERVER_EVENT_KINDS)[number];

export type ServerEvent = {
  readonly kind: ServerEventKind;
  readonly runId: string | null;
};

/** The event the server sent under `name`, or null for keep-alives and anything this app does not know. */
export const toServerEvent = (name: string, payload: string): ServerEvent | null => {
  const kind = SERVER_EVENT_KINDS.find((candidate) => candidate === name);
  if (kind === undefined) return null;

  return { kind, runId: readRunId(parseJson(payload)) };
};

const readRunId = (body: unknown): string | null => {
  const hasRunId = typeof body === "object" && body !== null && "runId" in body;
  if (!hasRunId) return null;

  return typeof body.runId === "string" ? body.runId : null;
};

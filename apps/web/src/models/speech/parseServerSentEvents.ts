export type ServerSentEvent = {
  readonly event: string;
  readonly payload: string;
};

export type ParsedEvents = {
  readonly events: readonly ServerSentEvent[];
  /** An event not yet ended by a blank line, kept for the next part of the stream. */
  readonly rest: string;
};

const toEvent = (block: string): readonly ServerSentEvent[] => {
  const lines = block.split("\n");
  const event = lines.find((line) => line.startsWith("event:"))?.slice("event:".length).trim() ?? "message";
  const payload = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice("data:".length).trimStart())
    .join("\n");
  return payload.length === 0 ? [] : [{ event, payload }];
};

/** Server-sent events from a fetch body (EventSource cannot POST a recording). */
export const parseServerSentEvents = (buffered: string): ParsedEvents => {
  const blocks = buffered.replaceAll("\r\n", "\n").split("\n\n");
  const rest = blocks.at(-1) ?? "";
  return { events: blocks.slice(0, -1).flatMap(toEvent), rest };
};

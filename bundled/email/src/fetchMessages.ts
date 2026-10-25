import type { ImapFlow } from "imapflow";

import { parseMessage, type ParsedMessage } from "./parseMessage.ts";

export type FetchedMessage = ParsedMessage & {
  readonly uid: number;
};

/** Messages by UID in the open folder, each read only to its first `maxBytes` (headers and the start of the text). */
export const fetchMessages = async (client: ImapFlow, range: string, maxBytes: number): Promise<readonly FetchedMessage[]> => {
  const messages = await client.fetchAll(range, { uid: true, source: { start: 0, maxLength: maxBytes } }, { uid: true });
  return messages.map((message) => ({ ...parseMessage(message.source?.toString("utf8") ?? ""), uid: message.uid }));
};

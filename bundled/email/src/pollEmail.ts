import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { SignalDraft, TriggerSourcePoll, TriggerSourcePollResult } from "@work-os/sdk/defineTriggerSource";
import { z } from "zod";

import { INBOX, POLL_FETCH_BYTES, POLL_MESSAGE_LIMIT, RECEIVED_KIND, SIGNAL_TEXT_LIMIT } from "./email.constants.ts";
import { emailCredential, type EmailCredential } from "./emailCredential.ts";
import { fetchMessages, type FetchedMessage } from "./fetchMessages.ts";
import { inFolder, withImap } from "./openMailbox.ts";
import { bareAddress, displayName } from "./parseMessage.ts";

const EmailPollStateSchema = z.object({ uidValidity: z.string().optional(), lastUid: z.number().int().optional() });

type EmailPollState = z.infer<typeof EmailPollStateSchema>;

type InboxPosition = { readonly uidValidity: string; readonly uidNext: number };

// New messages in INBOX by UID: the first poll (or a new UIDVALIDITY) only notes where the inbox ends, so connecting
// does not replay it. Messages are read to their first 16 KB; attachments beyond that are never downloaded.
export const pollEmail = async (poll: TriggerSourcePoll): Promise<TriggerSourcePollResult | CapabilityError> => {
  const credential = await emailCredential(poll.secret).readCredential();
  if (credential instanceof CapabilityError) return credential;
  const state = EmailPollStateSchema.safeParse(poll.state).data ?? {};

  return withImap(credential, async (client) =>
    inFolder(client, INBOX, async () => {
      const position = inboxPosition(client.mailbox);
      if (position === null) return new CapabilityError("The server did not say where INBOX ends.");
      const isFresh = state.uidValidity !== position.uidValidity || state.lastUid === undefined;
      if (isFresh) return { signals: [], state: { uidValidity: position.uidValidity, lastUid: position.uidNext - 1 } };

      return readNewMessages(client, credential, state, position);
    }),
  );
};

const inboxPosition = (mailbox: unknown): InboxPosition | null => {
  const parsed = z.object({ uidValidity: z.coerce.string(), uidNext: z.number().int() }).safeParse(mailbox);
  return parsed.success ? parsed.data : null;
};

const readNewMessages = async (
  client: Parameters<typeof fetchMessages>[0],
  credential: EmailCredential,
  state: EmailPollState,
  position: InboxPosition,
): Promise<TriggerSourcePollResult> => {
  const lastUid = state.lastUid ?? 0;
  if (position.uidNext <= lastUid + 1) return { signals: [], state: { uidValidity: position.uidValidity, lastUid } };

  // `n:*` returns the newest message even when it is older than n, so the result is filtered again.
  const fetched = await fetchMessages(client, `${String(lastUid + 1)}:*`, POLL_FETCH_BYTES);
  const fresh = fetched.filter((message) => message.uid > lastUid).toSorted((left, right) => left.uid - right.uid).slice(0, POLL_MESSAGE_LIMIT);
  const newestUid = Math.max(lastUid, ...fresh.map((message) => message.uid));
  return { signals: fresh.map((message) => toSignal(message, credential, position)), state: { uidValidity: position.uidValidity, lastUid: newestUid } };
};

const isAddressedTo = (message: FetchedMessage, address: string): boolean => message.to.some((recipient) => bareAddress(recipient) === bareAddress(address));

const toSignal = (message: FetchedMessage, credential: EmailCredential, position: InboxPosition): SignalDraft => {
  const sender = displayName(message.from);
  const subject = message.subject.length === 0 ? "(no subject)" : message.subject;
  return {
    kind: RECEIVED_KIND,
    externalId: message.messageId ?? `${position.uidValidity}:${String(message.uid)}`,
    title: `${sender}: ${subject}`,
    url: null,
    projectId: null,
    payload: {
      uid: message.uid,
      from: message.from,
      to: [...message.to],
      cc: [...message.cc],
      subject,
      text: message.text.slice(0, SIGNAL_TEXT_LIMIT),
      messageId: message.messageId ?? "",
      inReplyTo: message.inReplyTo ?? "",
      references: [...message.references],
      date: message.date ?? "",
      isDirect: isAddressedTo(message, credential.address),
      mentionsMe: false,
    },
    occurredAt: dateOrNow(message.date),
  };
};

const dateOrNow = (date: string | null): string => {
  const parsed = date === null ? Number.NaN : Date.parse(date);
  if (Number.isNaN(parsed)) return new Date().toISOString();

  return new Date(parsed).toISOString();
};

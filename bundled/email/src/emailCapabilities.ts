import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { ARCHIVE_FALLBACK, DRAFTS_FALLBACK, EMAIL_CONNECTION_KIND, INBOX, READ_FETCH_BYTES, UID_PATTERN } from "./email.constants.ts";
import { emailCredential } from "./emailCredential.ts";
import { fetchMessages } from "./fetchMessages.ts";
import { findSpecialFolder, inFolder, withImap } from "./openMailbox.ts";
import { composeMail, sendMail } from "./sendMail.ts";

const requireUid = (target: string): string | CapabilityError => {
  if (UID_PATTERN.test(target)) return target;

  return new CapabilityError(`Target must be the message's INBOX uid (a number, from the signal's payload), not "${target}".`);
};

const OutgoingSchema = z.object({
  to: z.array(z.string().min(3)).min(1),
  cc: z.array(z.string().min(3)).default([]),
  subject: z.string().min(1).max(998),
  body: z.string().min(1).max(200_000),
  inReplyTo: z.string().optional(),
  references: z.array(z.string()).default([]),
});

const toOutgoing = (fields: z.infer<typeof OutgoingSchema>) => ({
  to: fields.to,
  cc: fields.cc,
  subject: fields.subject,
  text: fields.body,
  inReplyTo: fields.inReplyTo ?? null,
  references: withReplyTarget(fields.references, fields.inReplyTo),
});

/** A reply's References end with the message it answers. */
const withReplyTarget = (references: readonly string[], inReplyTo: string | undefined): readonly string[] => {
  if (inReplyTo === undefined) return references;

  return [...new Set([...references, inReplyTo])];
};

export const readMessageCapability = defineCapability({
  id: "email.message.read",
  connectionKind: EMAIL_CONNECTION_KIND,
  description: "Read one message in INBOX: headers and its plain text (attachments are not read). Target: the message's uid.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const uid = requireUid(context.target);
    if (uid instanceof CapabilityError) return uid;
    const credential = await emailCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const messages = await withImap(credential, async (client) => inFolder(client, INBOX, async () => fetchMessages(client, uid, READ_FETCH_BYTES)));
    if (messages instanceof CapabilityError) return messages;
    const [message] = messages;
    if (message === undefined) return new CapabilityError(`There is no message ${uid} in INBOX.`);

    const header = [`From: ${message.from}`, `To: ${message.to.join(", ")}`, `Cc: ${message.cc.join(", ")}`, `Subject: ${message.subject}`, `Date: ${message.date ?? ""}`];
    return [...header, `Message-ID: ${message.messageId ?? ""}`, `References: ${message.references.join(" ")}`, "", message.text].join("\n");
  },
});

export const createDraftCapability = defineCapability({
  id: "email.draft.create",
  connectionKind: EMAIL_CONNECTION_KIND,
  description: "Save a message to your Drafts folder without sending it. Target: empty. Arguments: to, cc, subject, body, inReplyTo and references (the message ids of a reply). You approve, and may edit, the subject and body.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["subject", "body"],
  argumentsSchema: OutgoingSchema,
  execute: async (context) => {
    const credential = await emailCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;
    const raw = await composeMail(credential, toOutgoing(context.arguments));
    if (raw instanceof CapabilityError) return raw;

    const saved = await withImap(credential, async (client) => {
      const drafts = await findSpecialFolder(client, "\\Drafts", DRAFTS_FALLBACK);
      const appended = await client.append(drafts, raw, ["\\Draft", "\\Seen"]);
      if (appended === false) return new CapabilityError(`${drafts} did not take the draft.`);
      return drafts;
    });
    return saved instanceof CapabilityError ? saved : `Saved the draft "${context.arguments.subject}" in ${saved}.`;
  },
});

export const sendMessageCapability = defineCapability({
  id: "email.message.send",
  connectionKind: EMAIL_CONNECTION_KIND,
  description: "Send a message from your address. Target: empty. Arguments: to, cc, subject, body, inReplyTo and references (the original's Message-ID and References, for a reply). Cannot be undone: you approve, and may edit, the subject and body every time.",
  effect: "irreversible",
  executionSite: "server",
  editableFields: ["subject", "body"],
  argumentsSchema: OutgoingSchema,
  execute: async (context) => {
    const credential = await emailCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const messageId = await sendMail(credential, toOutgoing(context.arguments));
    return messageId instanceof CapabilityError ? messageId : `Sent "${context.arguments.subject}" to ${context.arguments.to.join(", ")} (${messageId}).`;
  },
});

export const labelMessageCapability = defineCapability({
  id: "email.message.label",
  connectionKind: EMAIL_CONNECTION_KIND,
  description: "Archive a message, mark it read, or move it to a folder (a label, in Gmail). Target: the message's INBOX uid. Arguments: action (archive, markRead or move), folder (for move).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["folder"],
  argumentsSchema: z.object({ action: z.enum(["archive", "markRead", "move"]), folder: z.string().min(1).optional() }),
  execute: async (context) => {
    const uid = requireUid(context.target);
    if (uid instanceof CapabilityError) return uid;
    const credential = await emailCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const { action, folder } = context.arguments;
    const done = await withImap(credential, async (client) =>
      inFolder(client, INBOX, async () => {
        if (action === "markRead") {
          await client.messageFlagsAdd(uid, ["\\Seen"], { uid: true });
          return "Marked it read.";
        }
        const archive = await findSpecialFolder(client, "\\Archive", ARCHIVE_FALLBACK);
        const destination = folder ?? archive;
        const moved = await client.messageMove(uid, destination, { uid: true });
        if (moved === false) return new CapabilityError(`Could not move it to ${destination}.`);
        return `Moved it to ${destination}.`;
      }),
    );
    return done;
  },
});

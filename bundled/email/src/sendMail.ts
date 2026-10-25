import { attemptAsync } from "@work-os/sdk/attempt";
import type { CapabilityError } from "@work-os/sdk/CapabilityError";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";

import { CONNECTION_TIMEOUT_MILLISECONDS, SMTP_TLS_PORT } from "./email.constants.ts";
import type { EmailCredential } from "./emailCredential.ts";

export type OutgoingMail = {
  readonly to: readonly string[];
  readonly cc: readonly string[];
  readonly subject: string;
  readonly text: string;
  readonly inReplyTo: string | null;
  readonly references: readonly string[];
};

const toMailOptions = (credential: EmailCredential, mail: OutgoingMail) => ({
  from: credential.address,
  to: [...mail.to],
  cc: [...mail.cc],
  subject: mail.subject,
  text: mail.text,
  ...(mail.inReplyTo === null ? {} : { inReplyTo: mail.inReplyTo }),
  ...(mail.references.length === 0 ? {} : { references: [...mail.references] }),
});

const createTransport = (credential: EmailCredential) =>
  nodemailer.createTransport({
    host: credential.smtpHost,
    port: credential.smtpPort,
    secure: credential.smtpPort === SMTP_TLS_PORT,
    auth: { user: credential.username, pass: credential.password },
    connectionTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
    greetingTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
  });

/** Sends through the connection's SMTP server and returns the new message's id. */
export const sendMail = async (credential: EmailCredential, mail: OutgoingMail): Promise<string | CapabilityError> =>
  attemptAsync(`${credential.smtpHost} did not take the message`, async () => {
    const info = await createTransport(credential).sendMail(toMailOptions(credential, mail));
    return info.messageId;
  });

/** Signs in to SMTP without sending anything. */
export const verifySmtp = async (credential: EmailCredential): Promise<true | CapabilityError> =>
  attemptAsync(`Could not sign in to ${credential.smtpHost}`, async () => createTransport(credential).verify());

/** The message as raw RFC 822 text, for saving as a draft. */
export const composeMail = async (credential: EmailCredential, mail: OutgoingMail): Promise<Buffer | CapabilityError> =>
  attemptAsync("Could not compose the draft", async () => new MailComposer(toMailOptions(credential, mail)).compile().build());

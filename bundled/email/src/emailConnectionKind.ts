import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineConnectionKind } from "@work-os/sdk/defineConnectionKind";

import { EMAIL_CONNECTION_KIND, INBOX } from "./email.constants.ts";
import { emailCredential } from "./emailCredential.ts";
import { withImap } from "./openMailbox.ts";
import { verifySmtp } from "./sendMail.ts";

const field = { help: "", isSecret: false, isOptional: false, input: "text" } as const;

export const emailConnectionKind = defineConnectionKind({
  kind: EMAIL_CONNECTION_KIND,
  label: "Email",
  help: "An IMAP account with an app password (Gmail: turn on 2-step verification, then Google Account → Security → App passwords; iCloud and Fastmail have the same). Port 993 means TLS; SMTP on 465 means TLS, other ports upgrade with STARTTLS when the server offers it.",
  fields: [
    { ...field, name: "imapHost", label: "IMAP host", placeholder: "imap.gmail.com" },
    { ...field, name: "imapPort", label: "IMAP port", input: "number", isOptional: true, placeholder: "993" },
    { ...field, name: "username", label: "Username", placeholder: "you@example.com" },
    { ...field, name: "password", label: "App password", isSecret: true, placeholder: "" },
    { ...field, name: "smtpHost", label: "SMTP host", help: "Leave empty to use the IMAP host.", isOptional: true, placeholder: "smtp.gmail.com" },
    { ...field, name: "smtpPort", label: "SMTP port", input: "number", isOptional: true, placeholder: "465" },
    { ...field, name: "address", label: "Your address", help: "Leave empty when it is the username.", isOptional: true, placeholder: "you@example.com" },
  ],
  test: async ({ secret }) => {
    const credential = await emailCredential(secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const status = await withImap(credential, async (client) => {
      const counts = await client.status(INBOX, { messages: true, unseen: true });
      if (counts === false) return new CapabilityError("The server would not say what is in INBOX.");
      return counts;
    });
    if (status instanceof CapabilityError) return status;
    const smtp = await verifySmtp(credential);
    if (smtp instanceof CapabilityError) return new CapabilityError(`Reading works (INBOX has ${String(status.messages ?? 0)} messages), but sending does not: ${smtp.message}`);
    return `Signed in as ${credential.username}: INBOX has ${String(status.messages ?? 0)} messages, ${String(status.unseen ?? 0)} unread; SMTP accepted the login.`;
  },
});

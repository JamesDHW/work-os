import { pastedCredential, type CredentialProvider } from "@work-os/sdk/CredentialProvider";
import { z } from "zod";

import { IMAP_TLS_PORT, SMTP_TLS_PORT } from "./email.constants.ts";

const PortSchema = (fallback: number) => z.coerce.number().int().min(1).max(65_535).default(fallback);

/** IMAP for reading and drafts, SMTP for sending; SMTP uses the IMAP host and login unless given its own host. */
export const EmailCredentialSchema = z
  .object({
    imapHost: z.string().min(1),
    imapPort: PortSchema(IMAP_TLS_PORT),
    username: z.string().min(1),
    password: z.string().min(1),
    smtpHost: z.string().min(1).optional(),
    smtpPort: PortSchema(SMTP_TLS_PORT),
    address: z.string().min(1).optional(),
  })
  .transform((credential) => ({ ...credential, smtpHost: credential.smtpHost ?? credential.imapHost, address: credential.address ?? credential.username }));

export type EmailCredential = z.output<typeof EmailCredentialSchema>;

export const emailCredential = (secret: string | null): CredentialProvider<EmailCredential> => pastedCredential(secret, EmailCredentialSchema);

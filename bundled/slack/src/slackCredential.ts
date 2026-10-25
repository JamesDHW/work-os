import { pastedCredential, type CredentialProvider } from "@work-os/sdk/CredentialProvider";
import { z } from "zod";

/** A bot token, and optionally a user token for reading where the bot is not a member and for sending as the user. */
export const SlackCredentialSchema = z.union([
  z.object({ botToken: z.string().min(1), userToken: z.string().min(1).optional() }),
  z.string().min(1).transform((botToken) => ({ botToken, userToken: undefined })),
]);

export type SlackCredential = z.output<typeof SlackCredentialSchema>;

export const slackCredential = (secret: string | null): CredentialProvider<SlackCredential> => pastedCredential(secret, SlackCredentialSchema);

/** The user token when there is one: it reads what the user sees and sends as them. */
export const readingToken = (credential: SlackCredential): string => credential.userToken ?? credential.botToken;

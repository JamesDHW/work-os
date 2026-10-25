import { attemptAsync } from "@work-os/sdk/attempt";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { ImapFlow } from "imapflow";

import { CONNECTION_TIMEOUT_MILLISECONDS, IMAP_TLS_PORT } from "./email.constants.ts";
import type { EmailCredential } from "./emailCredential.ts";

const createClient = (credential: EmailCredential): ImapFlow =>
  new ImapFlow({
    host: credential.imapHost,
    port: credential.imapPort,
    secure: credential.imapPort === IMAP_TLS_PORT,
    auth: { user: credential.username, pass: credential.password },
    logger: false,
    disableAutoIdle: true,
    connectionTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
    greetingTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
    socketTimeout: CONNECTION_TIMEOUT_MILLISECONDS * 3,
  });

const closeQuietly = async (client: ImapFlow): Promise<undefined> => {
  await attemptAsync("Closing the mail connection", async () => client.logout());
  client.close();
  return undefined;
};

/**
 * Signs in, runs `operation` with the client, and signs out whatever happened. Each call is its own connection: polls
 * are minutes apart, so a pooled connection would mostly sit idle.
 */
export const withImap = async <Result>(credential: EmailCredential, operation: (client: ImapFlow) => Promise<Result | CapabilityError>): Promise<Result | CapabilityError> => {
  const client = createClient(credential);
  client.on("error", () => undefined);
  const connected = await attemptAsync(`Could not sign in to ${credential.imapHost}`, async () => client.connect());
  if (connected instanceof CapabilityError) {
    client.close();
    return connected;
  }

  const result = await attemptAsync(`${credential.imapHost} refused a command`, async () => operation(client));
  await closeQuietly(client);
  return result;
};

/** Opens a folder for the operation and releases it afterwards. */
export const inFolder = async <Result>(client: ImapFlow, folder: string, operation: () => Promise<Result | CapabilityError>): Promise<Result | CapabilityError> => {
  const lock = await client.getMailboxLock(folder);
  const result = await attemptAsync(`Working in ${folder} failed`, operation);
  lock.release();
  return result;
};

/** The folder the server marks with a special use such as \Drafts, or the usual name. */
export const findSpecialFolder = async (client: ImapFlow, specialUse: string, fallback: string): Promise<string> => {
  const folders = await client.list();
  return folders.find((folder) => folder.specialUse === specialUse)?.path ?? fallback;
};

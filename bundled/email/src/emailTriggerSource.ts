import { defineTriggerSource } from "@work-os/sdk/defineTriggerSource";

import { EMAIL_CONNECTION_KIND, EMAIL_SOURCE_ID, POLL_INTERVAL_SECONDS, RECEIVED_KIND } from "./email.constants.ts";
import { pollEmail } from "./pollEmail.ts";

export const emailTriggerSource = defineTriggerSource({
  id: EMAIL_SOURCE_ID,
  connectionKind: EMAIL_CONNECTION_KIND,
  description: "New messages in your INBOX. Routing rules (from contains @company.com) place them in projects.",
  signalKinds: [{ kind: RECEIVED_KIND, description: "A message arrived in your INBOX." }],
  intervalSeconds: POLL_INTERVAL_SECONDS,
  poll: pollEmail,
});

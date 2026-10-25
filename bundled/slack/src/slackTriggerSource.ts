import { defineTriggerSource } from "@work-os/sdk/defineTriggerSource";

import { pollSlack } from "./pollSlack.ts";
import { DM_KIND, MENTIONED_KIND, POLL_INTERVAL_SECONDS, SLACK_CONNECTION_KIND, SLACK_SOURCE_ID, THREAD_REPLY_KIND } from "./slack.constants.ts";

export const slackTriggerSource = defineTriggerSource({
  id: SLACK_SOURCE_ID,
  connectionKind: SLACK_CONNECTION_KIND,
  description: "Messages in the conversations the Slack token can read. A project's slack.channel setting (id or name) places that channel's signals in it.",
  signalKinds: [
    { kind: MENTIONED_KIND, description: "Someone mentioned you." },
    { kind: DM_KIND, description: "Someone sent you a direct message." },
    { kind: THREAD_REPLY_KIND, description: "Someone replied in a thread you wrote in." },
  ],
  intervalSeconds: POLL_INTERVAL_SECONDS,
  poll: pollSlack,
});

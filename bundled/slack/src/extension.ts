import { defineExtension } from "@work-os/sdk/defineExtension";

import { addSlackReactionCapability, draftSlackMessageCapability, readSlackMessagesCapability, sendSlackMessageCapability } from "./slackCapabilities.ts";
import { slackConnectionKind } from "./slackConnectionKind.ts";
import { slackTriggerSource } from "./slackTriggerSource.ts";

export const extension = defineExtension({
  name: "slack",
  capabilities: [readSlackMessagesCapability, draftSlackMessageCapability, sendSlackMessageCapability, addSlackReactionCapability],
  triggerSources: [slackTriggerSource],
  connectionKinds: [slackConnectionKind],
});

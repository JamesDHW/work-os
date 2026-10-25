import { defineExtension } from "@work-os/sdk/defineExtension";

import { createDraftCapability, labelMessageCapability, readMessageCapability, sendMessageCapability } from "./emailCapabilities.ts";
import { emailConnectionKind } from "./emailConnectionKind.ts";
import { emailTriggerSource } from "./emailTriggerSource.ts";

export const extension = defineExtension({
  name: "email",
  capabilities: [readMessageCapability, createDraftCapability, sendMessageCapability, labelMessageCapability],
  triggerSources: [emailTriggerSource],
  connectionKinds: [emailConnectionKind],
});

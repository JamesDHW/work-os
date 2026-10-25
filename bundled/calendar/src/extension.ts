import { defineExtension } from "@work-os/sdk/defineExtension";

import { calendarConnectionKind } from "./calendarConnectionKind.ts";
import { calendarTriggerSource } from "./calendarTriggerSource.ts";
import { readEventsCapability } from "./readEventsCapability.ts";

export const extension = defineExtension({
  name: "calendar",
  capabilities: [readEventsCapability],
  triggerSources: [calendarTriggerSource],
  connectionKinds: [calendarConnectionKind],
});

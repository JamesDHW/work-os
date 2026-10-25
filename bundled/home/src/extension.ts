import { defineExtension } from "@work-os/sdk/defineExtension";

import { readMemoryCapability, saveMemoryCapability, searchMemoryCapability } from "./memoryCapabilities.ts";
import { listInboxCapability, listProjectsCapability, listRunsCapability, listStandardsCapability, startRunCapability } from "./workspaceCapabilities.ts";

export const extension = defineExtension({
  name: "home",
  capabilities: [
    readMemoryCapability,
    searchMemoryCapability,
    saveMemoryCapability,
    startRunCapability,
    listRunsCapability,
    listInboxCapability,
    listProjectsCapability,
    listStandardsCapability,
  ],
});

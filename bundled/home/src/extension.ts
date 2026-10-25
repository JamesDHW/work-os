import { defineExtension } from "@work-os/sdk/defineExtension";

import { listObservationsCapability, readProjectSummaryCapability, saveProjectNoteCapability } from "./knowledgeCapabilities.ts";
import { readMemoryCapability, saveMemoryCapability, searchMemoryCapability } from "./memoryCapabilities.ts";
import { bindStandardCapability, listSkillCandidatesCapability, promoteSkillCapability } from "./projectCapabilities.ts";
import {
  leaveNoteCapability,
  listSignalsCapability,
  proposeAutonomyCapability,
  readAgendaCapability,
  readStandardRecordCapability,
  saveRoutingRuleCapability,
} from "./signalCapabilities.ts";
import { createTriggerCapability, deleteTriggerCapability, listTriggersCapability, updateTriggerCapability } from "./triggerCapabilities.ts";
import { listInboxCapability, listProjectsCapability, listRunsCapability, listStandardsCapability, readUsageCapability, startRunCapability } from "./workspaceCapabilities.ts";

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
    listTriggersCapability,
    createTriggerCapability,
    updateTriggerCapability,
    deleteTriggerCapability,
    readUsageCapability,
    readProjectSummaryCapability,
    saveProjectNoteCapability,
    listObservationsCapability,
    listSignalsCapability,
    saveRoutingRuleCapability,
    readAgendaCapability,
    leaveNoteCapability,
    readStandardRecordCapability,
    proposeAutonomyCapability,
    bindStandardCapability,
    listSkillCandidatesCapability,
    promoteSkillCapability,
  ],
});

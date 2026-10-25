import { createListAgenda } from "@work-os/core/agenda/listAgenda";
import type { ChangeConversationSettings } from "@work-os/core/conversations/changeConversationSettings";
import { createChangeHomeSettings, type ChangeHomeSettings } from "@work-os/core/home/changeHomeSettings";
import { createEnsureHomeConversation } from "@work-os/core/home/ensureHomeConversation";
import { createGetHomeTranscript, type GetHomeTranscript } from "@work-os/core/home/getHomeTranscript";
import { createReadHomeAgentDefaults } from "@work-os/core/home/readHomeAgentDefaults";
import { createSendHomeMessage, type SendHomeMessage } from "@work-os/core/home/sendHomeMessage";
import type { AgentRuntime } from "@work-os/core/runs/AgentRuntime";

import type { ServerContext } from "./ServerContext.ts";

export type HomeOperations = {
  readonly sendHomeMessage: SendHomeMessage;
  readonly getHomeTranscript: GetHomeTranscript;
  readonly changeHomeSettings: ChangeHomeSettings;
};

export const composeHomeOperations = (context: ServerContext, agentRuntime: AgentRuntime, changeConversationSettings: ChangeConversationSettings): HomeOperations => {
  const { stores, clock, randomSource, eventBus } = context;
  const readHomeAgentDefaults = createReadHomeAgentDefaults(context.workspacePackages);
  const ensureHomeConversation = createEnsureHomeConversation({ ...stores, agentRuntime, capabilityRegistry: context.capabilityRegistry, readHomeAgentDefaults, clock });
  return {
    sendHomeMessage: createSendHomeMessage({
      ...stores,
      ensureHomeConversation,
      agentRuntime,
      eventBus,
      randomSource,
      clock,
      projectKnowledgeStore: context.projectKnowledgeStore,
      listAgenda: createListAgenda({ agendaStore: context.agendaStore, triggerSourceRegistry: context.triggerSourceRegistry }),
    }),
    getHomeTranscript: createGetHomeTranscript({ ...stores, agentRuntime, readHomeAgentDefaults }),
    changeHomeSettings: createChangeHomeSettings({ ensureHomeConversation, readHomeAgentDefaults, changeConversationSettings, eventBus }),
  };
};

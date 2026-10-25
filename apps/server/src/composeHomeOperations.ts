import { createListAgenda } from "@work-os/core/agenda/listAgenda";
import { createGetHomeTranscript, type GetHomeTranscript } from "@work-os/core/home/getHomeTranscript";
import { createSendHomeMessage, type SendHomeMessage } from "@work-os/core/home/sendHomeMessage";
import type { AgentRuntime } from "@work-os/core/runs/AgentRuntime";

import type { ServerContext } from "./ServerContext.ts";

export type HomeOperations = {
  readonly sendHomeMessage: SendHomeMessage;
  readonly getHomeTranscript: GetHomeTranscript;
};

export const composeHomeOperations = (context: ServerContext, agentRuntime: AgentRuntime): HomeOperations => {
  const { stores, clock, randomSource, eventBus } = context;
  return {
    sendHomeMessage: createSendHomeMessage({
      ...stores,
      agentRuntime,
      workspacePackages: context.workspacePackages,
      capabilityRegistry: context.capabilityRegistry,
      eventBus,
      randomSource,
      clock,
      projectKnowledgeStore: context.projectKnowledgeStore,
      listAgenda: createListAgenda({ agendaStore: context.agendaStore, triggerSourceRegistry: context.triggerSourceRegistry }),
    }),
    getHomeTranscript: createGetHomeTranscript({ ...stores, agentRuntime }),
  };
};

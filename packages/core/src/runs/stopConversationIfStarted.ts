import type { Run } from "@work-os/domain/runs/Run";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

import type { AgentRuntime } from "./AgentRuntime.ts";

export const stopConversationIfStarted = async (agentRuntime: Pick<AgentRuntime, "stopConversation">, run: Run): Promise<WorkOsError | undefined> => {
  if (run.conversationId === null) return undefined;

  return agentRuntime.stopConversation(run.conversationId);
};

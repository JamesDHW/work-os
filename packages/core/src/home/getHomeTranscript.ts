import type { AgentDefaults } from "@work-os/domain/conversations/ConversationSettings";
import { NO_CHOSEN_SETTINGS } from "@work-os/domain/conversations/conversationSettings.constants";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { AgentRuntime } from "../runs/AgentRuntime.ts";
import type { RunTranscript } from "../runs/RunTranscript.ts";
import type { HomeStore } from "./HomeStore.ts";
import type { ReadHomeAgentDefaults } from "./readHomeAgentDefaults.ts";

export type HomeTranscript = RunTranscript & {
  readonly conversationId: string | null;
  /** The Home agent's own model and effort, which the composer's "agent's own" stands for; null when they cannot be read. */
  readonly defaults: AgentDefaults | null;
};

type GetHomeTranscriptDependencies = {
  readonly homeStore: Pick<HomeStore, "findHomeConversation">;
  readonly agentRuntime: Pick<AgentRuntime, "readTranscript">;
  readonly readHomeAgentDefaults: ReadHomeAgentDefaults;
};

export type GetHomeTranscript = (workspaceId: WorkspaceId) => Promise<HomeTranscript | WorkOsError>;

export const createGetHomeTranscript = (dependencies: GetHomeTranscriptDependencies): GetHomeTranscript => {
  return async (workspaceId) => {
    const [conversation, read] = await Promise.all([dependencies.homeStore.findHomeConversation(workspaceId), dependencies.readHomeAgentDefaults(workspaceId)]);
    if (conversation instanceof WorkOsError) return conversation;
    const defaults = read instanceof WorkOsError ? null : { model: read.model, thinkingLevel: read.thinkingLevel };
    if (conversation === null) return { conversationId: null, entries: [], streamingText: null, settings: NO_CHOSEN_SETTINGS, defaults };

    const transcript = await dependencies.agentRuntime.readTranscript(conversation.conversationId);
    if (transcript instanceof WorkOsError) return transcript;

    return { ...transcript, conversationId: conversation.conversationId, defaults };
  };
};

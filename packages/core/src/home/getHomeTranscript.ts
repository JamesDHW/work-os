import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { AgentRuntime } from "../runs/AgentRuntime.ts";
import type { RunTranscript } from "../runs/RunTranscript.ts";
import type { HomeStore } from "./HomeStore.ts";

export type HomeTranscript = RunTranscript & {
  readonly conversationId: string | null;
};

type GetHomeTranscriptDependencies = {
  readonly homeStore: Pick<HomeStore, "findHomeConversation">;
  readonly agentRuntime: Pick<AgentRuntime, "readTranscript">;
};

export type GetHomeTranscript = (workspaceId: WorkspaceId) => Promise<HomeTranscript | WorkOsError>;

export const createGetHomeTranscript = (dependencies: GetHomeTranscriptDependencies): GetHomeTranscript => {
  return async (workspaceId) => {
    const conversation = await dependencies.homeStore.findHomeConversation(workspaceId);
    if (conversation instanceof WorkOsError) return conversation;
    if (conversation === null) return { conversationId: null, entries: [], streamingText: null };

    const transcript = await dependencies.agentRuntime.readTranscript(conversation.conversationId);
    if (transcript instanceof WorkOsError) return transcript;

    return { ...transcript, conversationId: conversation.conversationId };
  };
};

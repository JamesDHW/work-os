import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import type { Extension, Harness } from "@earendil-works/pi-durable";
import type { StartConversationInput, StartHomeConversationInput } from "@work-os/core/runs/AgentRuntime";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { HomeLinkDoc } from "./HomeLinkDoc.ts";
import { RunLinkDoc } from "./RunLinkDoc.ts";

export const startConversation = async (harness: Harness, input: StartConversationInput): Promise<string | WorkOsError> => {
  const conversation = await tryCatchAsync(() =>
    harness.createConversation(
      {
        ownership: { kind: "ownerless" },
        agent: {
          model: input.spec.agent.model,
          thinkingLevel: input.spec.agent.thinkingLevel,
          instructions: input.instructions,
          cwd: input.workspacePath,
        },
        init: async (transaction, conversationId) => {
          const link = await transaction.doc(RunLinkDoc, conversationId);
          link.runId = input.runId;
        },
      },
      BACKGROUND_CONTEXT,
    ),
  );
  if (conversation instanceof WorkOsError) return conversation;

  return String(conversation.id);
};

export const startHomeConversation = async (harness: Harness, homeExtension: Extension, input: StartHomeConversationInput): Promise<string | WorkOsError> => {
  const conversation = await tryCatchAsync(() =>
    harness.createConversation(
      {
        ownership: { kind: "ownerless" },
        agent: { model: input.model, thinkingLevel: input.thinkingLevel, instructions: input.instructions, extensions: [homeExtension] },
        init: async (transaction, conversationId) => {
          const link = await transaction.doc(HomeLinkDoc, conversationId);
          link.workspaceId = input.workspaceId;
        },
      },
      BACKGROUND_CONTEXT,
    ),
  );
  if (conversation instanceof WorkOsError) return conversation;

  return String(conversation.id);
};

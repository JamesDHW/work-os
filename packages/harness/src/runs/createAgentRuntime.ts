import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import { AgentDoc, type Conversation, type Extension, type Harness } from "@earendil-works/pi-durable";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import type { AgentRuntime } from "@work-os/core/runs/AgentRuntime";
import type { RunToolHandlers } from "@work-os/core/runs/RunToolHandlers";
import type { Logger } from "@work-os/core/system/Logger";
import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { configureConversation } from "./configureConversation.ts";
import { createConversationWatchers } from "./conversationWatchers.state.ts";
import { findSettledAnswer } from "./findSettledAnswer.ts";
import { readChosenSettings } from "./readChosenSettings.ts";
import { readHomeWorkspaceId } from "./readHomeWorkspaceId.ts";
import { readRunId } from "./readRunId.ts";
import { readStreamingText } from "./readStreamingText.ts";
import { startConversation, startHomeConversation } from "./startConversations.ts";
import { toConversationId } from "./toConversationId.ts";
import { toKnownThinkingLevel } from "./toKnownThinkingLevel.ts";
import { toModelCalls } from "./toModelCalls.ts";
import { toTranscript } from "./toTranscript.ts";

export type AgentRuntimeOptions = {
  readonly harness: Harness;
  readonly handlers: RunToolHandlers;
  readonly homeHandlers: HomeToolHandlers;
  readonly homeExtension: Extension;
  readonly logger: Logger;
};

export type ClosableAgentRuntime = AgentRuntime & { readonly stopWatching: () => undefined };

export const createAgentRuntime = (options: AgentRuntimeOptions): ClosableAgentRuntime => {
  const { harness, handlers, homeHandlers, logger } = options;
  const watchers = createConversationWatchers();

  const openConversation = async (conversationId: string): Promise<Conversation | WorkOsError> => {
    const id = toConversationId(conversationId);
    if (id instanceof WorkOsError) return id;

    const conversation = await tryCatchAsync(() => harness.conversation(id, BACKGROUND_CONTEXT));
    if (conversation instanceof WorkOsError) return conversation;
    if (conversation === undefined) return new NotFoundError(`Conversation ${conversationId} does not exist.`);
    return conversation;
  };

  const settleWhenIdle = async (conversation: Conversation): Promise<undefined> => {
    const settled = await tryCatchAsync(async () => {
      await conversation.waitForIdle(BACKGROUND_CONTEXT);
      const runId = await readRunId(harness, conversation.id, BACKGROUND_CONTEXT);
      const homeWorkspaceId = await readHomeWorkspaceId(harness, conversation.id, BACKGROUND_CONTEXT);
      const view = await conversation.context(BACKGROUND_CONTEXT);
      const agent = await harness.snapshot(AgentDoc, conversation.id, BACKGROUND_CONTEXT);
      const calls = toModelCalls(view.entries, toKnownThinkingLevel(agent?.thinkingLevel));
      await handlers.recordModelUsage({ conversationId: String(conversation.id), runId, workspaceId: homeWorkspaceId, calls });
      return { runId, answer: findSettledAnswer(view.messages) };
    });
    if (settled instanceof WorkOsError) {
      logger.warn("Could not observe a conversation.", { message: settled.message });
      return undefined;
    }
    const { runId, answer } = settled;
    const hasAnswer = runId !== null && answer !== null;
    if (hasAnswer) {
      await handlers.handleTurnSettled({ runId, answerText: answer });
    }
    return undefined;
  };

  return {
    startConversation: async (input) => startConversation(harness, input),
    submitMessage: async (input) => {
      const conversation = await openConversation(input.conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      const submission = { type: "input", content: input.text, requestId: input.requestId, whenBusy: input.mode } as const;
      const submitted = await tryCatchAsync(() => conversation.submit(submission, BACKGROUND_CONTEXT));
      if (submitted instanceof WorkOsError) return submitted;

      void settleWhenIdle(conversation);
      return undefined;
    },
    readTranscript: async (conversationId) => {
      const conversation = await openConversation(conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      return tryCatchAsync(async () => {
        const view = await conversation.context(BACKGROUND_CONTEXT);
        const streamingText = await readStreamingText(harness, conversation.id, BACKGROUND_CONTEXT);
        return { entries: toTranscript(view.entries), streamingText, settings: readChosenSettings(view.entries) };
      });
    },
    configureConversation: async (input) => {
      const conversation = await openConversation(input.conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      return configureConversation(harness, conversation, input);
    },
    stopConversation: async (conversationId) => {
      const conversation = await openConversation(conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      const aborted = await tryCatchAsync(() => conversation.abort(BACKGROUND_CONTEXT));
      return aborted instanceof WorkOsError ? aborted : undefined;
    },
    watchConversation: async (runId: RunId, conversationId) => {
      const conversation = await openConversation(conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      const watched = await tryCatchAsync(() => watchers.watch(runId, conversation, () => void handlers.reportRunActivity(runId)));
      if (watched instanceof WorkOsError) return watched;

      void settleWhenIdle(conversation);
      return undefined;
    },
    startHomeConversation: async (input) => startHomeConversation(harness, options.homeExtension, input),
    watchHomeConversation: async (workspaceId, conversationId) => {
      const conversation = await openConversation(conversationId);
      if (conversation instanceof WorkOsError) return conversation;

      const watched = await tryCatchAsync(() => watchers.watch(conversationId, conversation, () => void homeHandlers.reportHomeActivity(workspaceId)));
      return watched instanceof WorkOsError ? watched : undefined;
    },
    stopWatching: () => watchers.stopAll(),
  };
};

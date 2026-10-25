import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import type { Conversation, Extension, Harness } from "@earendil-works/pi-durable";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import type { AgentRuntime, StartConversationInput, StartHomeConversationInput } from "@work-os/core/runs/AgentRuntime";
import type { RunToolHandlers } from "@work-os/core/runs/RunToolHandlers";
import type { Logger } from "@work-os/core/system/Logger";
import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createConversationWatchers } from "./conversationWatchers.state.ts";
import { findSettledAnswer } from "./findSettledAnswer.ts";
import { HomeLinkDoc } from "./HomeLinkDoc.ts";
import { readHomeWorkspaceId } from "./readHomeWorkspaceId.ts";
import { readRunId } from "./readRunId.ts";
import { readStreamingText } from "./readStreamingText.ts";
import { RunLinkDoc } from "./RunLinkDoc.ts";
import { toConversationId } from "./toConversationId.ts";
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
      await handlers.recordModelUsage({ conversationId: String(conversation.id), runId, workspaceId: homeWorkspaceId, calls: toModelCalls(view.entries) });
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
        return { entries: toTranscript(view.entries), streamingText: await readStreamingText(harness, conversation.id, BACKGROUND_CONTEXT) };
      });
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

const startConversation = async (harness: Harness, input: StartConversationInput): Promise<string | WorkOsError> => {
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

const startHomeConversation = async (harness: Harness, homeExtension: Extension, input: StartHomeConversationInput): Promise<string | WorkOsError> => {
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

import type { ThinkingLevel } from "@work-os/domain/agents/AgentPreset";
import type { ModelReference } from "@work-os/domain/agents/ModelReference";
import type { ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";
import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { RunSpec } from "@work-os/domain/runs/RunSpec";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunTranscript } from "./RunTranscript.ts";

export type StartConversationInput = {
  readonly runId: RunId;
  readonly spec: RunSpec;
  readonly instructions: string;
  readonly workspacePath: string;
};

export type StartHomeConversationInput = {
  readonly workspaceId: WorkspaceId;
  readonly model: ModelReference;
  readonly thinkingLevel: ThinkingLevel;
  readonly instructions: string;
};

export type SubmitMessageInput = {
  readonly conversationId: string;
  readonly text: string;
  readonly mode: "steer" | "followUp";
  readonly requestId: string;
};

export type ConfigureConversationInput = {
  readonly conversationId: string;
  readonly model: ModelReference;
  readonly thinkingLevel: ThinkingLevel;
  /** What the person chose, recorded in the conversation as a settings entry. */
  readonly chosen: ChosenSettings;
};

export type AgentRuntime = {
  readonly startConversation: (input: StartConversationInput) => Promise<string | WorkOsError>;
  readonly submitMessage: (input: SubmitMessageInput) => Promise<WorkOsError | undefined>;
  readonly readTranscript: (conversationId: string) => Promise<RunTranscript | WorkOsError>;
  /** D78: the model and thinking level of the conversation's next model calls. */
  readonly configureConversation: (input: ConfigureConversationInput) => Promise<WorkOsError | undefined>;
  readonly stopConversation: (conversationId: string) => Promise<WorkOsError | undefined>;
  readonly watchConversation: (runId: RunId, conversationId: string) => Promise<WorkOsError | undefined>;
  /** The Home conversation runs the Home tools only: no project folder, no shell. */
  readonly startHomeConversation: (input: StartHomeConversationInput) => Promise<string | WorkOsError>;
  readonly watchHomeConversation: (workspaceId: WorkspaceId, conversationId: string) => Promise<WorkOsError | undefined>;
};

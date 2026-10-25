import { describeAgenda } from "@work-os/domain/agenda/describeAgenda";
import { describeProjectContext } from "@work-os/domain/home/describeProjectContext";
import { localDayRange } from "@work-os/domain/agenda/localDayRange";
import { withMessageContext } from "@work-os/domain/home/messageContext";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import type { ProjectId, UserId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ListAgenda } from "../agenda/listAgenda.ts";
import type { EventBus } from "../events/EventBus.ts";
import type { ProjectKnowledgeStore } from "../projects/ProjectKnowledgeStore.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import type { AgentRuntime } from "../runs/AgentRuntime.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { EnsureHomeConversation } from "./ensureHomeConversation.ts";

export type SendHomeMessageInput = {
  readonly workspaceId: WorkspaceId;
  readonly userId: UserId;
  readonly text: string;
  /** The project the app is scoped to (D75); its PROJECT.md and notes go with the message. */
  readonly projectId?: ProjectId | undefined;
};

type SendHomeMessageDependencies = {
  readonly ensureHomeConversation: EnsureHomeConversation;
  readonly agentRuntime: Pick<AgentRuntime, "submitMessage" | "watchHomeConversation">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
  readonly listAgenda: ListAgenda;
  readonly projectStore: Pick<ProjectStore, "findProject">;
  readonly projectKnowledgeStore: Pick<ProjectKnowledgeStore, "readProjectKnowledge">;
};

export type SendHomeMessage = (input: SendHomeMessageInput) => Promise<HomeConversation | WorkOsError>;

// The first message creates the workspace's one Home conversation (D54); later ones join it, even while it is busy.
export const createSendHomeMessage = (dependencies: SendHomeMessageDependencies): SendHomeMessage => {
  return async (input) => {
    const conversation = await dependencies.ensureHomeConversation(input.workspaceId, input.userId);
    if (conversation instanceof WorkOsError) return conversation;

    const watched = await dependencies.agentRuntime.watchHomeConversation(input.workspaceId, conversation.conversationId);
    if (watched instanceof WorkOsError) return watched;

    const requestId = dependencies.randomSource.createId();
    const text = await withContext(dependencies, input);
    const submitted = await dependencies.agentRuntime.submitMessage({ conversationId: conversation.conversationId, text, mode: "followUp", requestId });
    if (submitted instanceof WorkOsError) return submitted;

    dependencies.eventBus.publish({ kind: "homeUpdated", workspaceId: input.workspaceId });
    return conversation;
  };
};

// The agent sees today's calendar with every message, so it can plan around it without a capability call (phase 2 §3.3),
// and the scoped project's PROJECT.md and notes (D75). What cannot be read is left out; the message always goes.
const withContext = async (dependencies: SendHomeMessageDependencies, input: SendHomeMessageInput): Promise<string> => {
  const [calendar, project] = await Promise.all([describeTodaysCalendar(dependencies, input), describeScopedProject(dependencies, input)]);
  return withMessageContext(input.text, [project, calendar].filter((part) => part.length > 0).join("\n\n"));
};

const describeTodaysCalendar = async (dependencies: SendHomeMessageDependencies, input: SendHomeMessageInput): Promise<string> => {
  const agenda = await dependencies.listAgenda(input.workspaceId, localDayRange(dependencies.clock.now()));
  return agenda instanceof WorkOsError ? "" : describeAgenda(agenda);
};

const describeScopedProject = async (dependencies: SendHomeMessageDependencies, input: SendHomeMessageInput): Promise<string> => {
  if (input.projectId === undefined) return "";

  const [project, knowledge] = await Promise.all([
    dependencies.projectStore.findProject(input.workspaceId, input.projectId),
    dependencies.projectKnowledgeStore.readProjectKnowledge(input.workspaceId, input.projectId),
  ]);
  if (project instanceof WorkOsError) return "";
  if (knowledge instanceof WorkOsError) return "";
  return describeProjectContext(project, knowledge);
};

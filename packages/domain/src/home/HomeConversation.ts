import type { UserId, WorkspaceId } from "../identifiers/Identifiers.ts";

/** The one Home agent conversation of a workspace (D54). It acts for whoever wrote to it last (D23). */
export type HomeConversation = {
  readonly workspaceId: WorkspaceId;
  readonly conversationId: string;
  readonly lastUserId: UserId;
  readonly createdAt: string;
  readonly updatedAt: string;
};

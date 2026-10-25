import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type HomeStore = {
  readonly findHomeConversation: (workspaceId: WorkspaceId) => Promise<HomeConversation | null | WorkOsError>;
  readonly saveHomeConversation: (conversation: HomeConversation) => Promise<HomeConversation | WorkOsError>;
};

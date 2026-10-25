import type { ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";
import type { UserId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ChangeConversationSettings } from "../conversations/changeConversationSettings.ts";
import type { EventBus } from "../events/EventBus.ts";
import type { EnsureHomeConversation } from "./ensureHomeConversation.ts";
import type { ReadHomeAgentDefaults } from "./readHomeAgentDefaults.ts";

export type ChangeHomeSettingsInput = {
  readonly workspaceId: WorkspaceId;
  readonly userId: UserId;
  readonly chosen: ChosenSettings;
};

type ChangeHomeSettingsDependencies = {
  readonly ensureHomeConversation: EnsureHomeConversation;
  readonly readHomeAgentDefaults: ReadHomeAgentDefaults;
  readonly changeConversationSettings: ChangeConversationSettings;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type ChangeHomeSettings = (input: ChangeHomeSettingsInput) => Promise<WorkOsError | undefined>;

/** D78: the Home composer's model and effort; choosing one before the first message starts the conversation. */
export const createChangeHomeSettings = (dependencies: ChangeHomeSettingsDependencies): ChangeHomeSettings => {
  return async (input) => {
    const [conversation, defaults] = await Promise.all([dependencies.ensureHomeConversation(input.workspaceId, input.userId), dependencies.readHomeAgentDefaults(input.workspaceId)]);
    if (conversation instanceof WorkOsError) return conversation;
    if (defaults instanceof WorkOsError) return defaults;

    const changed = await dependencies.changeConversationSettings({ conversationId: conversation.conversationId, chosen: input.chosen, defaults });
    if (changed instanceof WorkOsError) return changed;
    dependencies.eventBus.publish({ kind: "homeUpdated", workspaceId: input.workspaceId });
    return undefined;
  };
};

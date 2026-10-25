import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import { AgentDoc, type Conversation, type Harness } from "@earendil-works/pi-durable";
import type { ConfigureConversationInput } from "@work-os/core/runs/AgentRuntime";
import type { SettingsEntry } from "@work-os/protocol/conversations/settingsEntry.schema";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { SETTINGS_ENTRY_KIND } from "./settingsEntry.constants.ts";
import { toKnownThinkingLevel } from "./toKnownThinkingLevel.ts";

/**
 * D78: the next model calls use the chosen model and thinking level (pi-ai maps the level to the provider's own
 * setting), and a display entry records the change for the transcript chips and the usage rows.
 */
export const configureConversation = async (harness: Harness, conversation: Conversation, input: ConfigureConversationInput): Promise<WorkOsError | undefined> => {
  const configured = await tryCatchAsync(async () => {
    const before = await harness.snapshot(AgentDoc, conversation.id, BACKGROUND_CONTEXT);
    await conversation.configure({ model: input.model, thinkingLevel: input.thinkingLevel }, BACKGROUND_CONTEXT);
    const settings: SettingsEntry = { chosen: input.chosen, fromThinkingLevel: toKnownThinkingLevel(before?.thinkingLevel), toThinkingLevel: input.thinkingLevel };
    await conversation.submit({ type: "write", entry: { kind: SETTINGS_ENTRY_KIND, ["data"]: settings } }, BACKGROUND_CONTEXT);
  });
  return configured instanceof WorkOsError ? configured : undefined;
};

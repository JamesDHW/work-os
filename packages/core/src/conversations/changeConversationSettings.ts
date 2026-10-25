import { applyChosenSettings } from "@work-os/domain/conversations/applyChosenSettings";
import type { AgentDefaults, ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ModelCatalogue } from "../models/ModelCatalogue.ts";
import type { AgentRuntime } from "../runs/AgentRuntime.ts";

export type ChangeConversationSettingsInput = {
  readonly conversationId: string;
  readonly chosen: ChosenSettings;
  readonly defaults: AgentDefaults;
};

type ChangeConversationSettingsDependencies = {
  readonly agentRuntime: Pick<AgentRuntime, "configureConversation">;
  readonly modelCatalogue: Pick<ModelCatalogue, "listAvailableModels">;
};

export type ChangeConversationSettings = (input: ChangeConversationSettingsInput) => Promise<WorkOsError | undefined>;

/** D78: the composer's model and effort for one conversation; a chosen model must be one a working provider offers. */
export const createChangeConversationSettings = (dependencies: ChangeConversationSettingsDependencies): ChangeConversationSettings => {
  return async (input) => {
    const known = await isKnownModel(dependencies, input.chosen.model);
    if (known instanceof WorkOsError) return known;

    const applied = applyChosenSettings(input.chosen, input.defaults);
    if (applied instanceof WorkOsError) return applied;
    return dependencies.agentRuntime.configureConversation({ conversationId: input.conversationId, ...applied, chosen: input.chosen });
  };
};

const isKnownModel = async (dependencies: ChangeConversationSettingsDependencies, model: string | null): Promise<WorkOsError | undefined> => {
  if (model === null) return undefined;

  const models = await dependencies.modelCatalogue.listAvailableModels();
  if (models instanceof WorkOsError) return models;
  if (models.some((summary) => summary.reference === model)) return undefined;
  return new InvalidRequestError(`No working provider offers ${model}; add or fix its provider in Settings → Models.`);
};

import type { ModelSummary } from "#web/api/apiTypes.ts";

export type ModelGroup = {
  readonly providerId: string;
  readonly models: readonly ModelSummary[];
};

/** The catalogue by provider, in the order providers first appear. */
export const groupModels = (models: readonly ModelSummary[]): readonly ModelGroup[] => {
  const providerIds = [...new Set(models.map((model) => model.providerId))];
  return providerIds.map((providerId) => ({ providerId, models: models.filter((model) => model.providerId === providerId) }));
};

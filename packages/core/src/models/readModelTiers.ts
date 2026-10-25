import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelTier } from "@work-os/domain/models/ModelTier";
import { MODEL_TIERS } from "@work-os/domain/models/modelTiers.constants";
import { withTierFallback } from "@work-os/domain/models/withTierFallback";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ModelCatalogue } from "./ModelCatalogue.ts";

export type ModelTierSetting = {
  readonly tier: ModelTier;
  /** What workos.yaml sets for this tier; null when it falls back to the default tier. */
  readonly model: string | null;
  /** The model runs of this tier use. */
  readonly effectiveModel: string | null;
  /** false when no configured provider serves the effective model, so runs of this tier fail. */
  readonly isAvailable: boolean;
};

type ReadModelTiersDependencies = {
  readonly workspacePackages: Pick<WorkspacePackages, "readModelAliases">;
  readonly modelCatalogue: Pick<ModelCatalogue, "listAvailableModels">;
};

export type ReadModelTiers = (workspaceId: WorkspaceId) => Promise<readonly ModelTierSetting[] | WorkOsError>;

export const createReadModelTiers = (dependencies: ReadModelTiersDependencies): ReadModelTiers => {
  return async (workspaceId) => {
    const [aliases, available] = await Promise.all([dependencies.workspacePackages.readModelAliases(workspaceId), dependencies.modelCatalogue.listAvailableModels()]);
    if (aliases instanceof WorkOsError) return aliases;

    const references = new Set(available instanceof WorkOsError ? [] : available.map((model) => model.reference));
    const effective = withTierFallback(aliases);
    return MODEL_TIERS.map((tier) => {
      const effectiveModel = effective[tier] ?? null;
      return { tier, model: aliases[tier] ?? null, effectiveModel, isAvailable: effectiveModel !== null && references.has(effectiveModel) };
    });
  };
};

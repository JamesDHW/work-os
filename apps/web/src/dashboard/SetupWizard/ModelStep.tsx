import type { FC } from "react";

import type { ModelSummary, ModelTierSetting } from "../../api/apiTypes.ts";
import { useModelsSection } from "../../settings/ModelsSection/ModelsSection.hook.ts";
import { ProviderForm } from "../../settings/ModelsSection/ProviderForm.tsx";
import { TierTable } from "../../settings/ModelsSection/TierTable.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";

export type ModelStepProps = {
  readonly workspaceId: string;
  readonly models: readonly ModelSummary[];
  readonly tiers: readonly ModelTierSetting[];
};

/** Saving a provider is its test: the models it serves appear in the tier table straight after. */
export const ModelStep: FC<ModelStepProps> = ({ workspaceId, models, tiers }) => {
  const model = useModelsSection();
  return (
    <>
      <Card>
        <SectionLabel count={models.length}>Models available</SectionLabel>
        {models.length === 0 ? <MutedText>None yet. Add a provider below.</MutedText> : <TierTable workspaceId={workspaceId} tiers={tiers} models={models} />}
      </Card>
      <Card>
        <SectionLabel>Add a provider</SectionLabel>
        <ProviderForm model={model} />
      </Card>
    </>
  );
};

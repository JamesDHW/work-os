import type { FC } from "react";

import type { ModelSummary, ModelTierSetting, SpeechStatus } from "#web/api/apiTypes.ts";
import { SpeechCard } from "#web/models/SpeechCard/SpeechCard.tsx";
import { useProviderForm } from "#web/models/ProviderForm/ProviderForm.hook.ts";
import { ProviderForm } from "#web/models/ProviderForm/ProviderForm.tsx";
import { TierTable } from "#web/models/TierTable/TierTable.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";

export type ModelStepProps = {
  readonly workspaceId: string;
  readonly models: readonly ModelSummary[];
  readonly tiers: readonly ModelTierSetting[];
  readonly speech: SpeechStatus;
};

/** Saving a provider is its test: the models it serves appear in the tier table straight after. */
export const ModelStep: FC<ModelStepProps> = ({ workspaceId, models, tiers, speech }) => {
  const model = useProviderForm();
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
      <SpeechCard speech={speech} />
    </>
  );
};

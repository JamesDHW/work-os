import type { FC } from "react";

import type { ModelProvider, ModelSummary, ModelTierSetting, ProviderUsage, SpeechStatus } from "#web/api/apiTypes.ts";
import { SpeechCard } from "#web/models/SpeechCard/SpeechCard.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { StatusBadge } from "#web/ui/StatusBadge/StatusBadge.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { PROVIDER_KIND_LABELS } from "#web/models/models.constants.ts";
import { useProviderForm, type ProviderFormModel } from "#web/models/ProviderForm/ProviderForm.hook.ts";
import { ProviderForm } from "#web/models/ProviderForm/ProviderForm.tsx";
import { TierTable } from "#web/models/TierTable/TierTable.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { PROVIDER_TABLE_COLUMNS } from "./ModelsSection.constants.ts";
import { ProviderUsageTable } from "./ProviderUsageTable.tsx";

export type ModelsSectionProps = {
  readonly workspaceId: string;
  readonly providers: readonly ModelProvider[];
  readonly models: readonly ModelSummary[];
  readonly tiers: readonly ModelTierSetting[];
  readonly providerUsage: readonly ProviderUsage[];
  readonly speech: SpeechStatus;
};

export const ModelsSection: FC<ModelsSectionProps> = ({ workspaceId, providers, models, tiers, providerUsage, speech }) => {
  const model = useProviderForm();
  const addButton = (
    <Button tone="primary">
      <Icon name="plus" />
      Add provider
    </Button>
  );

  return (
    <SettingsSection
      title="Models"
      description="Where runs get their model. Providers and their keys are shared by every workspace on this server (D76) and kept in the vault; the model for each tier is this workspace's own."
      actions={
        <Dialog title="Add or update a provider" trigger={addButton} isOpen={model.isProviderDialogOpen} onOpenChange={model.handleProviderDialogChange}>
          <ProviderForm model={model} />
        </Dialog>
      }
    >
      <SectionLabel>Tiers in this workspace</SectionLabel>
      <TierTable workspaceId={workspaceId} tiers={tiers} models={models} />
      <SectionLabel>Providers, shared by every workspace</SectionLabel>
      {providers.length === 0 ? <EmptyState>{describeNoProviders(models)}</EmptyState> : <ProviderTable model={model} providers={providers} />}
      <ErrorNotice message={model.isProviderDialogOpen ? null : model.errorMessage} />
      <ProviderUsageTable usage={providerUsage} />
      <SpeechCard speech={speech} />
    </SettingsSection>
  );
};

type ProviderTableProps = {
  readonly model: ProviderFormModel;
  readonly providers: readonly ModelProvider[];
};

const ProviderTable: FC<ProviderTableProps> = ({ model, providers }) => (
  <Table label="Model providers" columns={PROVIDER_TABLE_COLUMNS}>
    {providers.map((provider) => (
      <TableRow key={provider.id}>
        <TableCell kind="primary">
          {provider.name} <span>({provider.id})</span>
        </TableCell>
        <TableCell kind="muted">{PROVIDER_KIND_LABELS[provider.kind]}</TableCell>
        <TableCell kind="mono">{provider.baseUrl ?? "Default"}</TableCell>
        <TableCell kind="shrink">
          <StatusBadge tone={provider.hasApiKey ? "success" : "neutral"} label={credentialLabel(provider)} />
        </TableCell>
        <TableCell kind="shrink">
          {provider.source === "settings" ? (
            <Button tone="ghost" onClick={model.handleRemoveClick(provider.id)}>
              Remove
            </Button>
          ) : null}
        </TableCell>
      </TableRow>
    ))}
  </Table>
);

const describeNoProviders = (models: readonly ModelSummary[]): string => {
  if (models.length === 0) return "No model provider is configured, so runs cannot start yet.";
  return "No provider is saved here; the models above come from the server's own configuration.";
};

const credentialLabel = (provider: ModelProvider): string => {
  if (provider.source === "environment") return "From environment";
  return provider.hasApiKey ? "Key saved" : "No key";
};

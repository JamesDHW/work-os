import type { FC } from "react";

import type { ModelProvider, ModelSummary, ModelTierSetting, ProviderUsage } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Dialog } from "../../ui/Dialog/Dialog.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { PROVIDER_KIND_LABELS, PROVIDER_TABLE_COLUMNS } from "./models.constants.ts";
import { useModelsSection, type ModelsSectionModel } from "./ModelsSection.hook.ts";
import { ProviderForm } from "./ProviderForm.tsx";
import { ProviderUsageTable } from "./ProviderUsageTable.tsx";
import { TierTable } from "./TierTable.tsx";

export type ModelsSectionProps = {
  readonly workspaceId: string;
  readonly providers: readonly ModelProvider[];
  readonly models: readonly ModelSummary[];
  readonly tiers: readonly ModelTierSetting[];
  readonly providerUsage: readonly ProviderUsage[];
};

export const ModelsSection: FC<ModelsSectionProps> = ({ workspaceId, providers, models, tiers, providerUsage }) => {
  const model = useModelsSection();
  const addButton = (
    <Button tone="primary">
      <Icon name="plus" />
      Add provider
    </Button>
  );

  return (
    <SettingsSection
      title="Models"
      description="Where runs get their model. Add a provider, then choose a model for each tier. Keys are kept in the vault."
      actions={
        <Dialog title="Add or update a provider" trigger={addButton} isOpen={model.isProviderDialogOpen} onOpenChange={model.handleProviderDialogChange}>
          <ProviderForm model={model} />
        </Dialog>
      }
    >
      <TierTable workspaceId={workspaceId} tiers={tiers} models={models} />
      {providers.length === 0 ? <EmptyState>{describeNoProviders(models)}</EmptyState> : <ProviderTable model={model} providers={providers} />}
      <ErrorNotice message={model.isProviderDialogOpen ? null : model.errorMessage} />
      <ProviderUsageTable usage={providerUsage} />
    </SettingsSection>
  );
};

type ProviderTableProps = {
  readonly model: ModelsSectionModel;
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

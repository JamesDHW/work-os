import type { FC } from "react";

import type { Environment } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { Tabs } from "../../ui/Tabs/Tabs.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { EnvironmentEditor } from "./EnvironmentEditor.tsx";
import { hostRow } from "./EnvironmentsSection.css.ts";
import { useEnvironmentsSection } from "./EnvironmentsSection.hook.ts";

export type EnvironmentsSectionProps = {
  readonly workspaceId: string;
  readonly environments: readonly Environment[];
};

/** The environments library (D35): each is a devcontainer.json in a package; a project picks one. */
export const EnvironmentsSection: FC<EnvironmentsSectionProps> = ({ workspaceId, environments }) => {
  const model = useEnvironmentsSection(workspaceId, environments);
  const actions = (
    <div className={hostRow}>
      <TextInput value={model.newId} onChange={model.handleNewIdChange} placeholder="node-24" aria-label="New environment id" />
      <Button disabled={!model.isNewIdValid} isBusy={model.isCreating} onClick={model.handleCreate}>
        New environment
      </Button>
    </div>
  );

  return (
    <SettingsSection title="Environments" description="Where runs work: a container image, what it may reach and which secrets are masked. Pick one per project." actions={actions}>
      {environments.length === 0 ? <EmptyState>No environments are installed.</EmptyState> : null}
      <Tabs label="Environments" tabs={environments.map((environment) => ({ id: environment.id, label: environment.id }))} activeId={model.selected?.id ?? ""} onSelect={model.handleSelect} />
      {model.selected === undefined ? null : <EnvironmentEditor key={`${model.selected.id}:${JSON.stringify(model.selected.devcontainer)}`} workspaceId={workspaceId} environment={model.selected} />}
    </SettingsSection>
  );
};

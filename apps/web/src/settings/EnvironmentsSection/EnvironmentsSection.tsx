import type { FC } from "react";

import type { Environment, EnvironmentRequest, HostGroups } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { Tabs } from "#web/ui/Tabs/Tabs.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { EnvironmentEditor } from "./EnvironmentEditor.tsx";
import { hostRow } from "./EnvironmentsSection.css.ts";
import { useEnvironmentsSection } from "./EnvironmentsSection.hook.ts";

export type EnvironmentsSectionProps = {
  readonly workspaceId: string;
  readonly environments: readonly Environment[];
  readonly groups: HostGroups;
  /** Each environment's request log, by environment id. */
  readonly requests: Readonly<Record<string, readonly EnvironmentRequest[]>>;
};

// D77: a failing policy test or a group no package defines shows on the environment's tab.
const labelEnvironment = (environment: Environment): string => {
  const failing = environment.testResults.filter((result) => !result.isPassing).length + environment.unknownGroups.length;
  return failing === 0 ? environment.id : `${environment.id} (${String(failing)} failing)`;
};

/** The environments library (D35): each is a devcontainer.json in a package; a project picks one. */
export const EnvironmentsSection: FC<EnvironmentsSectionProps> = ({ workspaceId, environments, groups, requests }) => {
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
      <Tabs label="Environments" tabs={environments.map((environment) => ({ id: environment.id, label: labelEnvironment(environment) }))} activeId={model.selected?.id ?? ""} onSelect={model.handleSelect} />
      {model.selected === undefined ? null : <EnvironmentEditor key={`${model.selected.id}:${JSON.stringify(model.selected.devcontainer)}`} workspaceId={workspaceId} environment={model.selected} groups={groups} requests={requests[model.selected.id] ?? []} />}
    </SettingsSection>
  );
};

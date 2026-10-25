import type { FC } from "react";

import type { Connection, Environment, Project } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { WORKSPACE_DEFAULT_CONNECTION } from "../projects.constants.ts";
import { useProjectSettings } from "./ProjectSettings.hook.ts";

export type ProjectSettingsProps = {
  readonly workspaceId: string;
  readonly project: Project;
  readonly connections: readonly Connection[];
  readonly environments: readonly Environment[];
};

/** Where the project's runs run, which connections they use, and which outside resources its signals come from. */
export const ProjectSettings: FC<ProjectSettingsProps> = ({ workspaceId, project, connections, environments }) => {
  const model = useProjectSettings(workspaceId, project, connections);
  const kinds = [...new Set(connections.map((connection) => connection.kind))];
  const { form } = model;

  return (
    <Card>
      <Stack>
        <SectionLabel>Settings</SectionLabel>
        <Field label="Environment" hint="The dev container its runs start in, with its egress allowlist.">
          <SelectInput value={form.environmentId} onChange={model.handleTextChange("environmentId")}>
            {environments.map((environment) => (
              <option key={environment.id} value={environment.id}>
                {environment.id}
              </option>
            ))}
          </SelectInput>
        </Field>
        {kinds.map((kind) => (
          <Field key={kind} label={`${kind} connection`} hint="Runs here use only this one for the kind; the workspace default is the first.">
            <SelectInput value={form.connectionByKind[kind] ?? WORKSPACE_DEFAULT_CONNECTION} onChange={model.handleConnectionChange(kind)}>
              <option value={WORKSPACE_DEFAULT_CONNECTION}>Workspace default</option>
              {connections
                .filter((connection) => connection.kind === kind)
                .map((connection) => (
                  <option key={connection.id} value={connection.id}>
                    {connection.label}
                  </option>
                ))}
            </SelectInput>
          </Field>
        ))}
        <Field label="GitHub repository" hint="owner/name. The GitHub source watches its pull requests and comments.">
          <TextInput value={form.repository} onChange={model.handleTextChange("repository")} placeholder="owner/name" />
        </Field>
        <Field label="Slack channel" hint="A channel id or #name whose messages belong to this project.">
          <TextInput value={form.channel} onChange={model.handleTextChange("channel")} placeholder="#app" />
        </Field>
        <Stack direction="row" justify="end">
          <Button size="small" isBusy={model.isBusy} disabled={!model.isChanged} onClick={model.handleSave}>
            Save
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};

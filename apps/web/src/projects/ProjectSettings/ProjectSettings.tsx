import type { FC } from "react";

import type { Project } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { useProjectSettings } from "./ProjectSettings.hook.ts";

export type ProjectSettingsProps = {
  readonly workspaceId: string;
  readonly project: Project;
};

/** What outside resources the project maps to, so trigger sources know which signals are about it. */
export const ProjectSettings: FC<ProjectSettingsProps> = ({ workspaceId, project }) => {
  const model = useProjectSettings(workspaceId, project);
  return (
    <Card>
      <SectionLabel>Sources</SectionLabel>
      <Field label="GitHub repository" hint="owner/name. The GitHub trigger source watches its pull requests and comments.">
        <TextInput value={model.repository} onChange={model.handleRepositoryChange} placeholder="owner/name" />
      </Field>
      <Stack direction="row" justify="end">
        <Button size="small" isBusy={model.isBusy} disabled={!model.isChanged} onClick={model.handleSave}>
          Save
        </Button>
      </Stack>
    </Card>
  );
};

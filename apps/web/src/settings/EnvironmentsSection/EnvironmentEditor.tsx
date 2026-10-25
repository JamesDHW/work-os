import type { FC } from "react";

import type { Environment, EnvironmentRequest, HostGroups } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { TextArea } from "#web/ui/Field/TextArea.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { useEnvironmentEditor } from "./EnvironmentEditor.hook.ts";
import { NetworkAccessCard } from "./NetworkAccessCard.tsx";
import { PolicyTestsCard } from "./PolicyTestsCard.tsx";
import { RecentRequestsCard } from "./RecentRequestsCard.tsx";

export type EnvironmentEditorProps = {
  readonly workspaceId: string;
  readonly environment: Environment;
  readonly groups: HostGroups;
  readonly requests: readonly EnvironmentRequest[];
};

export const EnvironmentEditor: FC<EnvironmentEditorProps> = ({ workspaceId, environment, groups, requests }) => {
  const model = useEnvironmentEditor(workspaceId, environment, groups);
  const isInvalid = model.devcontainer === null;
  const unknownGroups = environment.unknownGroups.length === 0 ? null : `Saved rules name groups that no package defines: ${environment.unknownGroups.join(", ")}.`;

  return (
    <Stack gap="md">
      <ErrorNotice message={unknownGroups} />
      <NetworkAccessCard model={model} />
      <PolicyTestsCard model={model} />
      <RecentRequestsCard workspaceId={workspaceId} requests={requests} egress={model.egress} isBusy={model.isBusy} onAllowHere={model.handleAllowHere} />
      <Card>
        <Field label="devcontainer.json" hint={`environments/${environment.id}/devcontainer.json in the workspace package. Saving commits it.`}>
          <TextArea isCode rows={18} value={model.text} onChange={model.handleTextChange} spellCheck={false} />
        </Field>
        <ErrorNotice message={isInvalid ? "This is not a JSON object yet; fix it to save." : null} />
        <Stack direction="row" justify="end">
          <Button tone="primary" isBusy={model.isBusy} disabled={isInvalid} onClick={model.handleSave}>
            Save environment
          </Button>
        </Stack>
      </Card>
    </Stack>
  );
};

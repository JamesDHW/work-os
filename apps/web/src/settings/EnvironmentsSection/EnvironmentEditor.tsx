import type { FC } from "react";

import type { Environment } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { TextArea } from "#web/ui/Field/TextArea.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { Switch } from "#web/ui/Switch/Switch.tsx";
import { hostList, hostRow } from "./EnvironmentsSection.css.ts";
import { useEnvironmentEditor } from "./EnvironmentEditor.hook.ts";

export type EnvironmentEditorProps = {
  readonly workspaceId: string;
  readonly environment: Environment;
};

export const EnvironmentEditor: FC<EnvironmentEditorProps> = ({ workspaceId, environment }) => {
  const model = useEnvironmentEditor(workspaceId, environment);
  const isInvalid = model.devcontainer === null;

  return (
    <Stack gap="md">
      <Card>
        <SectionLabel count={model.egress.length}>Network access</SectionLabel>
        <MutedText>Hosts a run's container may reach through the egress gateway, besides each standard's own. Everything else is blocked.</MutedText>
        {model.egress.length === 0 ? <EmptyState>No hosts. Runs in this environment reach nothing outside.</EmptyState> : null}
        <ul className={hostList} aria-label="Allowed hosts">
          {model.egress.map((host) => (
            <li key={host} className={hostRow}>
              <code>{host}</code>
              <Button tone="ghost" size="small" aria-label={`Remove ${host}`} disabled={isInvalid} onClick={model.handleHostRemove(host)}>
                <Icon name="close" size="small" />
              </Button>
            </li>
          ))}
        </ul>
        <div className={hostRow}>
          <TextInput value={model.hostToAdd} onChange={model.handleHostToAddChange} placeholder="registry.npmjs.org" aria-label="Host to allow" />
          <Button size="small" disabled={isInvalid || model.hostToAdd.trim().length === 0} onClick={model.handleHostAdd}>
            Allow host
          </Button>
        </div>
        <div className={hostRow}>
          <Switch label="Inspect HTTPS" isOn={model.inspectTls} onToggle={model.handleInspectToggle} isDisabled={isInvalid} />
          <span>Inspect HTTPS so secrets are masked in encrypted requests too (D69). The container trusts the gateway's own certificate authority.</span>
        </div>
      </Card>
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

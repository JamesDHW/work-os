import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { FieldGroup } from "#web/ui/Field/FieldGroup.tsx";
import { KeyValue } from "#web/ui/KeyValue/KeyValue.tsx";
import { SegmentedControl } from "#web/ui/SegmentedControl/SegmentedControl.tsx";
import { THEME_SEGMENTS } from "../settings.constants.ts";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { useGeneralSection } from "./GeneralSection.hook.ts";

export type GeneralSectionProps = {
  readonly workspaceId: string;
  readonly workspaceName: string;
  readonly userName: string;
};

export const GeneralSection: FC<GeneralSectionProps> = ({ workspaceId, workspaceName, userName }) => {
  const model = useGeneralSection(workspaceId, workspaceName);

  return (
    <SettingsSection title="General" description="This workspace, who you are signed in as, and how this device shows work-os.">
      <Card>
        <KeyValue
          entries={[
            { label: "Workspace", value: workspaceName },
            { label: "Workspace id", value: workspaceId, isMono: true },
            { label: "Signed in as", value: userName },
          ]}
        />
      </Card>
      <Card>
        <Stack direction="row" gap="sm">
          <Field label="Workspace name">
            <TextInput value={model.name} onChange={model.handleNameChange} />
          </Field>
          <Button isBusy={model.isRenaming} disabled={!model.isNameChanged} onClick={model.handleRename}>
            Rename
          </Button>
        </Stack>
      </Card>
      <FieldGroup label="Appearance" hint="Kept on this device; the moon and sun in the top bar switch it too.">
        <SegmentedControl label="Appearance" segments={THEME_SEGMENTS} value={model.themeMode} onSelect={model.handleThemeSelect} />
      </FieldGroup>
    </SettingsSection>
  );
};

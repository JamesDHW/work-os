import type { FC } from "react";

import { Card } from "../../ui/Card/Card.tsx";
import { FieldGroup } from "../../ui/Field/FieldGroup.tsx";
import { KeyValue } from "../../ui/KeyValue/KeyValue.tsx";
import { SegmentedControl } from "../../ui/SegmentedControl/SegmentedControl.tsx";
import { THEME_SEGMENTS } from "../settings.constants.ts";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { useGeneralSection } from "./GeneralSection.hook.ts";

export type GeneralSectionProps = {
  readonly workspaceId: string;
  readonly workspaceName: string;
  readonly userName: string;
};

export const GeneralSection: FC<GeneralSectionProps> = ({ workspaceId, workspaceName, userName }) => {
  const model = useGeneralSection();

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
      <FieldGroup label="Appearance" hint="Kept on this device; the moon and sun in the top bar switch it too.">
        <SegmentedControl label="Appearance" segments={THEME_SEGMENTS} value={model.themeMode} onSelect={model.handleThemeSelect} />
      </FieldGroup>
    </SettingsSection>
  );
};

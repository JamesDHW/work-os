import type { FC, ReactNode } from "react";

import { MutedText } from "../../ui/Heading/Heading.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { sectionHeader, sectionTitle, sectionTitles } from "./SettingsSection.css.ts";

export type SettingsSectionProps = {
  readonly title: string;
  readonly description: string;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
};

export const SettingsSection: FC<SettingsSectionProps> = ({ title, description, actions, children }) => (
  <Stack gap="lg">
    <header className={sectionHeader}>
      <div className={sectionTitles}>
        <h2 className={sectionTitle}>{title}</h2>
        <MutedText>{description}</MutedText>
      </div>
      {actions}
    </header>
    {children}
  </Stack>
);

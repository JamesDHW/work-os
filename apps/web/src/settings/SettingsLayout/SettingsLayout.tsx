import { Link } from "@tanstack/react-router";
import type { FC, ReactNode } from "react";

import { Icon } from "../../ui/Icon/Icon.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { SETTINGS_SECTIONS } from "../settings.constants.ts";
import { sectionContent, settingsLayout, subNavigation, subNavigationLink } from "./SettingsLayout.css.ts";

export type SettingsLayoutProps = {
  readonly workspaceId: string;
  readonly children: ReactNode;
};

/** One settings section per page, chosen from a sub-navigation. */
export const SettingsLayout: FC<SettingsLayoutProps> = ({ workspaceId, children }) => (
  <Stack gap="lg">
    <PageHeader title="Settings" />
    <div className={settingsLayout}>
      <nav className={subNavigation} aria-label="Settings">
        {SETTINGS_SECTIONS.map((section) => (
          <Link key={section.to} className={subNavigationLink} to={section.to} params={{ workspaceId }}>
            <Icon name={section.icon} />
            {section.label}
          </Link>
        ))}
      </nav>
      <div className={sectionContent}>{children}</div>
    </div>
  </Stack>
);

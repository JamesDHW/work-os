import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { NotificationsSection } from "#web/settings/NotificationsSection/NotificationsSection.tsx";
import { SettingsSection } from "#web/settings/SettingsSection/SettingsSection.tsx";

const NotificationsRoute: FC = () => (
  <SettingsSection title="Notifications" description="Get a push notification on this device when a run needs you. On iPhone, add work-os to the home screen first.">
    <NotificationsSection />
  </SettingsSection>
);

export const Route = createFileRoute("/w/$workspaceId/settings/notifications/")({ component: NotificationsRoute });

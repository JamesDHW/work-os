import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { NotificationsSection } from "#web/settings/NotificationsSection/NotificationsSection.tsx";
import { SettingsSection } from "#web/settings/SettingsSection/SettingsSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const NotificationsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <SettingsSection title="Notifications" description="A push notification on your devices when a run needs you. On iPhone, add work-os to the home screen first.">
      <NotificationsSection workspaceId={workspaceId} devices={loaded.value} />
    </SettingsSection>
  );
};

export const Route = createFileRoute("/w/$workspaceId/settings/notifications/")({
  loader: async () => {
    const devices = await apiClient.GET("/api/push/subscriptions");
    if (devices.data === undefined) return toFailure(devices);
    return toReady(devices.data);
  },
  component: NotificationsRoute,
});

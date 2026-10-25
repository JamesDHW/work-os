import { createFileRoute, Outlet } from "@tanstack/react-router";
import type { FC } from "react";

import { SettingsLayout } from "#web/settings/SettingsLayout/SettingsLayout.tsx";

const SettingsLayoutRoute: FC = () => {
  const { workspaceId } = Route.useParams();
  return (
    <SettingsLayout workspaceId={workspaceId}>
      <Outlet />
    </SettingsLayout>
  );
};

export const Route = createFileRoute("/w/$workspaceId/settings")({ component: SettingsLayoutRoute });

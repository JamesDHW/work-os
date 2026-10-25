import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import type { FC } from "react";

import { GeneralSection } from "#web/settings/GeneralSection/GeneralSection.tsx";

const workspaceRoute = getRouteApi("/w/$workspaceId");

const GeneralRoute: FC = () => {
  const { workspace, userName } = workspaceRoute.useLoaderData();
  return <GeneralSection workspaceId={workspace.id} workspaceName={workspace.name} userName={userName} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/general/")({ component: GeneralRoute });

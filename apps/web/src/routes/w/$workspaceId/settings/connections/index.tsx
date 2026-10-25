import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { ConnectionsSection } from "#web/connections/ConnectionsSection/ConnectionsSection.tsx";
import { SettingsSection } from "#web/settings/SettingsSection/SettingsSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const ConnectionsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <SettingsSection title="Connections" description="Credentials for outside services. They stay encrypted on the server and never enter a container.">
      <ConnectionsSection workspaceId={workspaceId} connections={loaded.value.connections} capabilities={loaded.value.capabilities} />
    </SettingsSection>
  );
};

export const Route = createFileRoute("/w/$workspaceId/settings/connections/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [connections, capabilities] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/connections", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/capabilities", { params: path }),
    ]);
    if (connections.data === undefined) return toFailure(connections);
    if (capabilities.data === undefined) return toFailure(capabilities);
    return toReady({ connections: connections.data, capabilities: capabilities.data });
  },
  component: ConnectionsRoute,
});

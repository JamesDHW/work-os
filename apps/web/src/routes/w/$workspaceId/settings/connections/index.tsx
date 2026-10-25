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
    <SettingsSection title="Connectors" description="Every connector work-os has, built in or from a plugin, each with its connections: the credentials for one account. They stay encrypted on the server and never enter a container. Test signs in without changing anything; Poll now reads the service straight away.">
      <ConnectionsSection workspaceId={workspaceId} connections={loaded.value.connections} kinds={loaded.value.kinds} />
    </SettingsSection>
  );
};

export const Route = createFileRoute("/w/$workspaceId/settings/connections/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [connections, kinds] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/connections", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/connection-kinds", { params: path }),
    ]);
    if (connections.data === undefined) return toFailure(connections);
    if (kinds.data === undefined) return toFailure(kinds);
    return toReady({ connections: connections.data, kinds: kinds.data });
  },
  component: ConnectionsRoute,
});

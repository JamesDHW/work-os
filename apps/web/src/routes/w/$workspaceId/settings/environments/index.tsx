import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { EnvironmentsSection } from "#web/settings/EnvironmentsSection/EnvironmentsSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const EnvironmentsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <EnvironmentsSection workspaceId={workspaceId} environments={loaded.value.environments} groups={loaded.value.groups} requests={loaded.value.requests} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/environments/")({
  loader: async ({ params }) => {
    const path = { workspaceId: params.workspaceId };
    const [environments, groups] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/environments", { params: { path } }),
      apiClient.GET("/api/w/{workspaceId}/network-groups", { params: { path } }),
    ]);
    if (environments.data === undefined) return toFailure(environments);
    if (groups.data === undefined) return toFailure(groups);

    const logs = await Promise.all(
      environments.data.map(async (environment) => {
        const requests = await apiClient.GET("/api/w/{workspaceId}/environments/{environmentId}/requests", { params: { path: { ...path, environmentId: environment.id } } });
        return [environment.id, requests.data ?? []] as const;
      }),
    );
    return toReady({ environments: environments.data, groups: groups.data, requests: Object.fromEntries(logs) });
  },
  component: EnvironmentsRoute,
});

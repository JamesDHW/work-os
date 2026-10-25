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

  return <EnvironmentsSection workspaceId={workspaceId} environments={loaded.value} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/environments/")({
  loader: async ({ params }) => {
    const environments = await apiClient.GET("/api/w/{workspaceId}/environments", { params: { path: { workspaceId: params.workspaceId } } });
    if (environments.data === undefined) return toFailure(environments);
    return toReady(environments.data);
  },
  component: EnvironmentsRoute,
});

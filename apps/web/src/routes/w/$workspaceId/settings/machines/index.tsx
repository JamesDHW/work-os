import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { MachinesSection } from "#web/settings/MachinesSection/MachinesSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const MachinesRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <MachinesSection workspaceId={workspaceId} runners={loaded.value.runners} projects={loaded.value.projects} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/machines/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [runners, projects] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/runners", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
    ]);
    if (runners.data === undefined) return toFailure(runners);
    if (projects.data === undefined) return toFailure(projects);
    return toReady({ runners: runners.data, projects: projects.data });
  },
  component: MachinesRoute,
});

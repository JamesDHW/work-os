import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { SetupWizard } from "#web/dashboard/SetupWizard/SetupWizard.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const SetupRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  const { models, tiers, runners, projects, runs, environments, connections, speech } = loaded.value;
  return <SetupWizard workspaceId={workspaceId} models={models} tiers={tiers} runners={runners} projects={projects} runs={runs} environments={environments} connections={connections} speech={speech} />;
};

export const Route = createFileRoute("/w/$workspaceId/setup/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [models, tiers, runners, projects, runs, environments, connections, speech] = await Promise.all([
      apiClient.GET("/api/models"),
      apiClient.GET("/api/w/{workspaceId}/models/tiers", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/runners", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/runs", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/environments", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/connections", { params: path }),
      apiClient.GET("/api/speech"),
    ]);
    if (models.data === undefined) return toFailure(models);
    if (tiers.data === undefined) return toFailure(tiers);
    if (runners.data === undefined) return toFailure(runners);
    if (projects.data === undefined) return toFailure(projects);
    if (runs.data === undefined) return toFailure(runs);
    if (environments.data === undefined) return toFailure(environments);
    if (connections.data === undefined) return toFailure(connections);
    if (speech.data === undefined) return toFailure(speech);
    const setup = { models: models.data.models, tiers: tiers.data, runners: runners.data, projects: projects.data };
    return toReady({ ...setup, runs: runs.data, environments: environments.data, connections: connections.data, speech: speech.data });
  },
  component: SetupRoute,
});

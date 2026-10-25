import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { RunScreen } from "#web/runs/RunScreen/RunScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const RunRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  const { detail, capabilities, projects, usage, observations, models, speech, runners } = loaded.value;
  return <RunScreen workspaceId={workspaceId} detail={detail} capabilities={capabilities} projects={projects} usage={usage} observations={observations} models={models} speech={speech} runners={runners} />;
};

export const Route = createFileRoute("/w/$workspaceId/runs/$runId/")({
  loader: async ({ params }) => {
    const { workspaceId, runId } = params;
    const [detail, capabilities, projects, usage, observations, models, speech, runners] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/runs/{runId}", { params: { path: { workspaceId, runId } } }),
      apiClient.GET("/api/w/{workspaceId}/capabilities", { params: { path: { workspaceId } } }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: { path: { workspaceId } } }),
      apiClient.GET("/api/w/{workspaceId}/runs/{runId}/usage", { params: { path: { workspaceId, runId } } }),
      apiClient.GET("/api/w/{workspaceId}/observations", { params: { path: { workspaceId }, query: { runId, limit: 200 } } }),
      apiClient.GET("/api/models"),
      apiClient.GET("/api/speech"),
      apiClient.GET("/api/w/{workspaceId}/runners", { params: { path: { workspaceId } } }),
    ]);
    if (detail.data === undefined) return toFailure(detail);
    if (capabilities.data === undefined) return toFailure(capabilities);
    if (projects.data === undefined) return toFailure(projects);
    if (usage.data === undefined) return toFailure(usage);
    if (observations.data === undefined) return toFailure(observations);
    if (models.data === undefined) return toFailure(models);
    if (speech.data === undefined) return toFailure(speech);
    if (runners.data === undefined) return toFailure(runners);
    const loaded = { detail: detail.data, capabilities: capabilities.data, projects: projects.data, usage: usage.data, observations: observations.data };
    return toReady({ ...loaded, models: models.data.models, speech: speech.data, runners: runners.data });
  },
  component: RunRoute,
});

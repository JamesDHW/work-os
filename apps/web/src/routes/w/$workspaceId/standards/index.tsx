import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { StandardsScreen } from "#web/standards/StandardsScreen/StandardsScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const StandardsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  const { project } = Route.useSearch();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  const { standards, stats, signals, projects } = loaded.value;
  return <StandardsScreen workspaceId={workspaceId} standards={standards} stats={stats} signals={signals} projects={projects} scopeProjectId={project ?? null} />;
};

export const Route = createFileRoute("/w/$workspaceId/standards/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [standards, stats, signals, projects] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/standards", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standard-stats", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standard-signals", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
    ]);
    if (standards.data === undefined) return toFailure(standards);
    if (stats.data === undefined) return toFailure(stats);
    if (signals.data === undefined) return toFailure(signals);
    if (projects.data === undefined) return toFailure(projects);
    return toReady({ standards: standards.data, stats: stats.data, signals: signals.data, projects: projects.data });
  },
  component: StandardsRoute,
});

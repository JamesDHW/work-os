import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { TriggersScreen } from "#web/triggers/TriggersScreen/TriggersScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const TriggersRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  const { project } = Route.useSearch();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  const { triggers, signals, sources, standards, projects } = loaded.value;
  return <TriggersScreen workspaceId={workspaceId} triggers={triggers} signals={project === undefined ? signals : signals.filter((signal) => signal.projectId === project)} sources={sources} standards={standards} projects={projects} />;
};

export const Route = createFileRoute("/w/$workspaceId/triggers/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [triggers, signals, sources, standards, projects] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/triggers", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/signals", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/trigger-sources", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standards", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
    ]);
    if (triggers.data === undefined) return toFailure(triggers);
    if (signals.data === undefined) return toFailure(signals);
    if (sources.data === undefined) return toFailure(sources);
    if (standards.data === undefined) return toFailure(standards);
    if (projects.data === undefined) return toFailure(projects);
    return toReady({ triggers: triggers.data, signals: signals.data, sources: sources.data, standards: standards.data, projects: projects.data });
  },
  component: TriggersRoute,
});

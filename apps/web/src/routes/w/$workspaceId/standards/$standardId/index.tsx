import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { StandardEditor } from "#web/standards/StandardEditor/StandardEditor.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const StandardRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <StandardEditor
      key={loaded.value.standard.id}
      workspaceId={workspaceId}
      standard={loaded.value.standard}
      agents={loaded.value.agents}
      capabilities={loaded.value.capabilities.filter((capability) => isUsable(capability.connectionKind, loaded.value.connectionKinds))}
      criteriaLineBudget={loaded.value.settings.criteriaLineBudget}
      insight={loaded.value.insight}
      observations={loaded.value.observations}
      skills={loaded.value.skills}
      triggers={loaded.value.triggers}
      projects={loaded.value.projects}
      sources={loaded.value.sources}
    />
  );
};

// The capabilities offered are those the workspace can use: work-os's own, and those of kinds it has a connection for.
const isUsable = (connectionKind: string, connectionKinds: readonly string[]): boolean => connectionKind.length === 0 || connectionKinds.includes(connectionKind);

export const Route = createFileRoute("/w/$workspaceId/standards/$standardId/")({
  loader: async ({ params }) => {
    const { workspaceId, standardId } = params;
    const path = { path: { workspaceId } };
    const [standard, agents, capabilities, settings, insight, observations, skills, triggers, projects, sources, connections] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/standards/{standardId}", { params: { path: { workspaceId, standardId } } }),
      apiClient.GET("/api/w/{workspaceId}/agents", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/capabilities", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standard-settings", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standards/{standardId}/insight", { params: { path: { workspaceId, standardId } } }),
      apiClient.GET("/api/w/{workspaceId}/observations", { params: { ...path, query: { standardId, limit: 200 } } }),
      apiClient.GET("/api/w/{workspaceId}/skills", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/triggers", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/trigger-sources", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/connections", { params: path }),
    ]);
    if (standard.data === undefined) return toFailure(standard);
    if (agents.data === undefined) return toFailure(agents);
    if (capabilities.data === undefined) return toFailure(capabilities);
    if (settings.data === undefined) return toFailure(settings);
    if (insight.data === undefined) return toFailure(insight);
    if (observations.data === undefined) return toFailure(observations);
    if (skills.data === undefined) return toFailure(skills);
    if (triggers.data === undefined) return toFailure(triggers);
    if (projects.data === undefined) return toFailure(projects);
    if (sources.data === undefined) return toFailure(sources);
    if (connections.data === undefined) return toFailure(connections);
    const loaded = { standard: standard.data, agents: agents.data, capabilities: capabilities.data, settings: settings.data };
    const schedules = { triggers: triggers.data, projects: projects.data, sources: sources.data };
    const connectionKinds = connections.data.map((connection) => connection.kind);
    return toReady({ ...loaded, ...schedules, insight: insight.data, observations: observations.data, skills: skills.data, connectionKinds });
  },
  component: StandardRoute,
});

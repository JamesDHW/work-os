import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { ProjectScreen } from "#web/projects/ProjectScreen/ProjectScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const ProjectRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <ProjectScreen
      workspaceId={workspaceId}
      project={loaded.value.project}
      runners={loaded.value.runners}
      runs={loaded.value.runs}
      standards={loaded.value.standards}
      knowledge={loaded.value.knowledge}
      connections={loaded.value.connections}
      environments={loaded.value.environments}
      capabilities={loaded.value.capabilities}
      fileText={loaded.value.fileText}
    />
  );
};

export const Route = createFileRoute("/w/$workspaceId/p/$projectId/")({
  loader: async ({ params }) => {
    const { workspaceId, projectId } = params;
    const path = { path: { workspaceId } };
    const projectPath = { path: { workspaceId, projectId } };
    const [project, runners, runs, standards, knowledge, connections, environments, capabilities, file] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/projects/{projectId}", { params: { path: { workspaceId, projectId } } }),
      apiClient.GET("/api/w/{workspaceId}/runners", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/runs", { params: { ...path, query: { projectId } } }),
      apiClient.GET("/api/w/{workspaceId}/standards", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects/{projectId}/knowledge", { params: { path: { workspaceId, projectId } } }),
      apiClient.GET("/api/w/{workspaceId}/connections", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/environments", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/capabilities", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects/{projectId}/file", { params: projectPath }),
    ]);
    if (project.data === undefined) return toFailure(project);
    if (runners.data === undefined) return toFailure(runners);
    if (runs.data === undefined) return toFailure(runs);
    if (standards.data === undefined) return toFailure(standards);
    if (knowledge.data === undefined) return toFailure(knowledge);
    if (connections.data === undefined) return toFailure(connections);
    if (environments.data === undefined) return toFailure(environments);
    if (capabilities.data === undefined) return toFailure(capabilities);
    const loaded = { project: project.data, runners: runners.data, runs: runs.data, standards: standards.data, knowledge: knowledge.data };
    // A project from before phase 3 has no PROJECT.md until the server has started once; the raw tab is then empty.
    const fileText = file.data?.text ?? "";
    return toReady({ ...loaded, connections: connections.data, environments: environments.data, capabilities: capabilities.data, fileText });
  },
  component: ProjectRoute,
});

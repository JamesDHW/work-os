import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { RunsScreen } from "#web/runs/RunsScreen/RunsScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const RunsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  const { start, project } = Route.useSearch();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <RunsScreen
      key={project ?? "all"}
      workspaceId={workspaceId}
      runs={loaded.value.runs}
      projects={loaded.value.projects}
      standards={loaded.value.standards}
      startStandardId={start}
      scopeProjectId={project ?? null}
    />
  );
};

export type RunsSearch = {
  /** A standard id: opens the start-run dialog with it chosen (from the command palette). */
  readonly start?: string;
};

export const Route = createFileRoute("/w/$workspaceId/runs/")({
  validateSearch: (search: Record<string, unknown>): RunsSearch => (typeof search["start"] === "string" ? { start: search["start"] } : {}),
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [runs, projects, standards] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/runs", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standards", { params: path }),
    ]);
    if (runs.data === undefined) return toFailure(runs);
    if (projects.data === undefined) return toFailure(projects);
    if (standards.data === undefined) return toFailure(standards);
    return toReady({ runs: runs.data, projects: projects.data, standards: standards.data });
  },
  component: RunsRoute,
});

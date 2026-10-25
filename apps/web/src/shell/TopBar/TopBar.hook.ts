import { useMatch, useNavigate, useParams } from "@tanstack/react-router";

import type { Project, Workspace } from "../../api/apiTypes.ts";
import type { MenuItem } from "../../ui/Menu/Menu.tsx";

export type TopBarModel = {
  readonly projectLabel: string;
  readonly workspaceEntries: readonly MenuItem[];
  readonly projectEntries: readonly MenuItem[];
};

// The project selector names the project on project and run pages, and "All projects" everywhere else.
export const useTopBar = (workspaceId: string, workspaces: readonly Workspace[], projects: readonly Project[]): TopBarModel => {
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const runMatch = useMatch({ from: "/w/$workspaceId/runs/$runId/", shouldThrow: false });
  const runProjectId = runMatch?.loaderData?.kind === "ready" ? runMatch.loaderData.value.detail.run.projectId : undefined;
  const currentProjectId = params.projectId ?? runProjectId;
  const currentProject = projects.find((project) => project.id === currentProjectId);

  const workspaceEntries = workspaces.map((workspace) => ({
    id: workspace.id,
    label: workspace.name,
    icon: workspace.id === workspaceId ? ("check" as const) : ("home" as const),
    onSelect: () => void navigate({ to: "/w/$workspaceId", params: { workspaceId: workspace.id } }),
  }));
  const allProjects = { id: "all", label: "All projects", icon: "folder" as const, onSelect: () => void navigate({ to: "/w/$workspaceId/projects", params: { workspaceId } }) };
  const projectEntries = projects.map((project) => ({
    id: project.id,
    label: project.name,
    icon: project.id === currentProjectId ? ("check" as const) : ("folder" as const),
    onSelect: () => void navigate({ to: "/w/$workspaceId/p/$projectId", params: { workspaceId, projectId: project.id } }),
  }));

  return { projectLabel: currentProject?.name ?? "All projects", workspaceEntries, projectEntries: [allProjects, ...projectEntries] };
};

import { useNavigate } from "@tanstack/react-router";

import type { Project, Workspace } from "#web/api/apiTypes.ts";
import type { MenuItem } from "#web/ui/Menu/Menu.tsx";
import { useProjectScope } from "../useProjectScope.ts";
import { useStoredProjectScope } from "../useStoredProjectScope.ts";

export type TopBarModel = {
  readonly projectLabel: string;
  readonly workspaceEntries: readonly MenuItem[];
  readonly projectEntries: readonly MenuItem[];
};

// D75: the project selector is a scope. Choosing a project filters the app to it and never navigates.
export const useTopBar = (workspaceId: string, workspaces: readonly Workspace[], projects: readonly Project[]): TopBarModel => {
  const navigate = useNavigate();
  const scope = useProjectScope(workspaceId);
  useStoredProjectScope(workspaceId, projects);
  const currentProjectId = scope.projectId;
  const currentProject = projects.find((project) => project.id === currentProjectId);

  const workspaceEntries = workspaces.map((workspace) => ({
    id: workspace.id,
    label: workspace.name,
    icon: workspace.id === workspaceId ? ("check" as const) : ("home" as const),
    onSelect: () => void navigate({ to: "/w/$workspaceId", params: { workspaceId: workspace.id }, search: {} }),
  }));
  const allProjects = { id: "all", label: "All projects", icon: currentProject === undefined ? ("check" as const) : ("folder" as const), onSelect: () => scope.setProjectId(null) };
  const projectEntries = projects.map((project) => ({
    id: project.id,
    label: project.name,
    icon: project.id === currentProjectId ? ("check" as const) : ("folder" as const),
    onSelect: () => scope.setProjectId(project.id),
  }));

  return { projectLabel: currentProject?.name ?? "All projects", workspaceEntries, projectEntries: [allProjects, ...projectEntries] };
};

import type { ConnectionId, ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { applyProjectFile } from "@work-os/domain/projects/applyProjectFile";
import { EMPTY_SUMMARY } from "@work-os/domain/projects/emptySummary.constants";
import type { Project } from "@work-os/domain/projects/Project";
import { toProjectFile } from "@work-os/domain/projects/toProjectFile";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { ProjectFileStore } from "./ProjectFileStore.ts";
import type { ProjectChange, ProjectStore } from "./ProjectStore.ts";

type FileBackedProjectStoreDependencies = {
  /** The database rows: ids, workspace and the machine link. */
  readonly projectRows: ProjectStore;
  readonly projectFiles: ProjectFileStore;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
};

/**
 * D74: every project read overlays its PROJECT.md on its row, and every change is written to both, so the file in the
 * workspace package is the source of truth and the row keeps the project findable by id.
 */
export const createFileBackedProjectStore = (dependencies: FileBackedProjectStoreDependencies): ProjectStore => {
  const withFile = async (project: Project): Promise<Project | WorkOsError> => {
    const file = await dependencies.projectFiles.readProjectFile(project.workspaceId, project.id);
    if (file instanceof WorkOsError) return file;
    return file === null ? project : applyProjectFile(project, file);
  };

  const writeFile = async (project: Project, message: string): Promise<Project | WorkOsError> => {
    const [existing, connections] = await Promise.all([
      dependencies.projectFiles.readProjectFile(project.workspaceId, project.id),
      dependencies.connectionStore.listConnections(project.workspaceId),
    ]);
    if (existing instanceof WorkOsError) return existing;
    if (connections instanceof WorkOsError) return connections;

    const kindsByConnection = new Map<ConnectionId, string>(connections.map((connection) => [connection.id, connection.kind]));
    const file = toProjectFile({ project, kindsByConnection, summary: existing?.summary ?? EMPTY_SUMMARY });
    const saved = await dependencies.projectFiles.saveProjectFile(project.workspaceId, file, message);
    return saved instanceof WorkOsError ? saved : project;
  };

  const change = async (workspaceId: WorkspaceId, projectId: ProjectId, apply: (project: Project) => Project, message: string) => {
    const current = await findProject(workspaceId, projectId);
    if (current instanceof WorkOsError) return current;
    return writeFile(apply(current), message);
  };

  const findProject = async (workspaceId: WorkspaceId, projectId: ProjectId): Promise<Project | WorkOsError> => {
    const row = await dependencies.projectRows.findProject(workspaceId, projectId);
    if (row instanceof WorkOsError) return row;
    return withFile(row);
  };

  return {
    createProject: async (project) => {
      const created = await dependencies.projectRows.createProject(project);
      if (created instanceof WorkOsError) return created;
      return writeFile(created, `Add project ${created.name}`);
    },
    listProjects: async (workspaceId) => {
      const rows = await dependencies.projectRows.listProjects(workspaceId);
      if (rows instanceof WorkOsError) return rows;
      const projects = await Promise.all(rows.map(withFile));
      return projects.find((project): project is WorkOsError => project instanceof WorkOsError) ?? projects.filter((project): project is Project => !(project instanceof WorkOsError));
    },
    findProject,
    saveProjectSettings: async (workspaceId, projectId, settings) => {
      const row = await dependencies.projectRows.saveProjectSettings(workspaceId, projectId, settings);
      if (row instanceof WorkOsError) return row;
      return change(workspaceId, projectId, (project) => ({ ...project, settings }), "Change a project's routing");
    },
    updateProject: async (workspaceId, projectId, projectChange: ProjectChange) => {
      const row = await dependencies.projectRows.updateProject(workspaceId, projectId, projectChange);
      if (row instanceof WorkOsError) return row;
      return change(workspaceId, projectId, (project) => applyChange(project, projectChange), "Change a project's environment, connections or standards");
    },
  };
};

const applyChange = (project: Project, projectChange: ProjectChange): Project => ({
  ...project,
  connectionIds: projectChange.connectionIds ?? project.connectionIds,
  environmentId: projectChange.environmentId ?? project.environmentId,
  standards: projectChange.standards ?? project.standards,
});

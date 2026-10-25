import type { ConnectionId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { EMPTY_SUMMARY } from "@work-os/domain/projects/emptySummary.constants";
import { toProjectFile } from "@work-os/domain/projects/toProjectFile";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { ProjectFileStore } from "./ProjectFileStore.ts";
import type { ProjectStore } from "./ProjectStore.ts";

type AdoptProjectFilesDependencies = {
  readonly projectRows: Pick<ProjectStore, "listProjects">;
  readonly projectFiles: Pick<ProjectFileStore, "adoptProjectFile">;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
};

export type AdoptProjectFiles = (workspaceId: WorkspaceId) => Promise<readonly string[] | WorkOsError>;

/** D74 migration: writes PROJECT.md from each row (and its phase 2 summary.md) for projects that have none. */
export const createAdoptProjectFiles = (dependencies: AdoptProjectFilesDependencies): AdoptProjectFiles => {
  return async (workspaceId) => {
    const [projects, connections] = await Promise.all([dependencies.projectRows.listProjects(workspaceId), dependencies.connectionStore.listConnections(workspaceId)]);
    if (projects instanceof WorkOsError) return projects;
    if (connections instanceof WorkOsError) return connections;

    const kindsByConnection = new Map<ConnectionId, string>(connections.map((connection) => [connection.id, connection.kind]));
    const adopted = await Array.fromAsync(projects, async (project) => {
      const file = toProjectFile({ project, kindsByConnection, summary: EMPTY_SUMMARY });
      const isAdopted = await dependencies.projectFiles.adoptProjectFile(workspaceId, file);
      return { name: project.name, isAdopted };
    });
    const failure = adopted.map((entry) => entry.isAdopted).find((isAdopted): isAdopted is WorkOsError => isAdopted instanceof WorkOsError);
    if (failure !== undefined) return failure;
    return adopted.filter((entry) => entry.isAdopted === true).map((entry) => `Moved project ${entry.name} into PROJECT.md (D74).`);
  };
};

import type { ProjectStore } from "@work-os/core/projects/ProjectStore";
import { toConnectionId, toEnvironmentId, toProjectId, toRunnerId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { and, asc, eq } from "drizzle-orm";

import { projects } from "../tables/projects.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

type ProjectRow = typeof projects.$inferSelect;

export const createProjectStore = (database: WorkOsDatabase): ProjectStore => {
  const createProject = async (project: Project): Promise<Project | WorkOsError> => {
    const { standards: _standards, location, ...fields } = project;
    const row = { ...fields, runnerId: location.runnerId, path: location.path };
    const inserted = await tryCatchAsync(() => database.insert(projects).values(row));
    if (inserted instanceof WorkOsError) return inserted;

    return project;
  };

  const listProjects = async (workspaceId: WorkspaceId): Promise<readonly Project[] | WorkOsError> => {
    const rows = await tryCatchAsync(() =>
      database.select().from(projects).where(eq(projects.workspaceId, workspaceId)).orderBy(asc(projects.name)),
    );
    if (rows instanceof WorkOsError) return rows;

    return rows.map(toProject);
  };

  const findProject = async (workspaceId: WorkspaceId, projectId: ProjectId): Promise<Project | WorkOsError> => {
    const condition = and(eq(projects.workspaceId, workspaceId), eq(projects.id, projectId));
    const rows = await tryCatchAsync(() => database.select().from(projects).where(condition));
    if (rows instanceof WorkOsError) return rows;

    const row = rows[0];
    if (row === undefined) return new NotFoundError(`Project ${projectId} does not exist.`);
    return toProject(row);
  };

  const saveProjectSettings = async (workspaceId: WorkspaceId, projectId: ProjectId, settings: Readonly<Record<string, string>>): Promise<Project | WorkOsError> => {
    const condition = and(eq(projects.workspaceId, workspaceId), eq(projects.id, projectId));
    const updated = await tryCatchAsync(() => database.update(projects).set({ settings }).where(condition));
    if (updated instanceof WorkOsError) return updated;

    return findProject(workspaceId, projectId);
  };

  const updateProject: ProjectStore["updateProject"] = async (workspaceId, projectId, change) => {
    const condition = and(eq(projects.workspaceId, workspaceId), eq(projects.id, projectId));
    const columns = { connectionIds: change.connectionIds, environmentId: change.environmentId };
    const values = Object.fromEntries(Object.entries(columns).filter(([, value]) => value !== undefined));
    if (Object.keys(values).length === 0) return findProject(workspaceId, projectId);

    const updated = await tryCatchAsync(() => database.update(projects).set(values).where(condition));
    if (updated instanceof WorkOsError) return updated;
    return findProject(workspaceId, projectId);
  };

  return { createProject, listProjects, findProject, saveProjectSettings, updateProject };
};

const toProject = (row: ProjectRow): Project => ({
  id: toProjectId(row.id),
  workspaceId: toWorkspaceId(row.workspaceId),
  name: row.name,
  location: { runnerId: toRunnerId(row.runnerId), path: row.path },
  environmentId: toEnvironmentId(row.environmentId),
  connectionIds: row.connectionIds.map(toConnectionId),
  settings: row.settings,
  // Bindings live only in PROJECT.md (D74); the file-backed store fills them in.
  standards: [],
  createdAt: row.createdAt,
});

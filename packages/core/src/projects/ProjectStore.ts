import type { ConnectionId, EnvironmentId, ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import type { NotFoundError } from "@work-os/shared/NotFoundError";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type ProjectStore = {
  readonly createProject: (project: Project) => Promise<Project | WorkOsError>;
  readonly listProjects: (workspaceId: WorkspaceId) => Promise<readonly Project[] | WorkOsError>;
  readonly findProject: (workspaceId: WorkspaceId, projectId: ProjectId) => Promise<Project | NotFoundError | WorkOsError>;
  readonly saveProjectSettings: (
    workspaceId: WorkspaceId,
    projectId: ProjectId,
    settings: Readonly<Record<string, string>>,
  ) => Promise<Project | NotFoundError | WorkOsError>;
  readonly updateProject: (workspaceId: WorkspaceId, projectId: ProjectId, change: ProjectChange) => Promise<Project | NotFoundError | WorkOsError>;
};

export type ProjectChange = {
  readonly connectionIds?: readonly ConnectionId[] | undefined;
  readonly environmentId?: EnvironmentId | undefined;
  readonly standards?: readonly StandardBinding[] | undefined;
};

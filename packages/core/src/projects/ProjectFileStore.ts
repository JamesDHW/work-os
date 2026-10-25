import type { ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ProjectFile } from "@work-os/domain/projects/ProjectFile";
import type { NotFoundError } from "@work-os/shared/NotFoundError";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

/** `projects/<id>/PROJECT.md` in the workspace package (D74). Every save is a commit. */
export type ProjectFileStore = {
  /** null when the project has no PROJECT.md yet (a project from before phase 3, until the server starts once). */
  readonly readProjectFile: (workspaceId: WorkspaceId, projectId: ProjectId) => Promise<ProjectFile | null | WorkOsError>;
  readonly saveProjectFile: (workspaceId: WorkspaceId, file: ProjectFile, message: string) => Promise<WorkOsError | undefined>;
  /** The file as written, for the raw editor. */
  readonly readProjectFileText: (workspaceId: WorkspaceId, projectId: ProjectId) => Promise<string | NotFoundError | WorkOsError>;
  /** Saves edited text after validating it; the id in it must be the project's. */
  readonly saveProjectFileText: (workspaceId: WorkspaceId, projectId: ProjectId, text: string) => Promise<ProjectFile | WorkOsError>;
  /**
   * Writes PROJECT.md for a project that has none, taking its body and provenance from phase 2's `summary.md`, which it
   * removes. false when the project already had a PROJECT.md.
   */
  readonly adoptProjectFile: (workspaceId: WorkspaceId, file: ProjectFile) => Promise<boolean | WorkOsError>;
};

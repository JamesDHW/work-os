import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

/** A project by id or exact name, so a model need not look ids up first. */
export const resolveProject = async (operations: WorkOsOperations, workspaceId: WorkspaceId, idOrName: string): Promise<Project | CapabilityError> => {
  const projects = await operations.projectStore.listProjects(workspaceId);
  if (projects instanceof WorkOsError) return new CapabilityError(projects.message, { cause: projects });

  const isNamed = (candidate: Project): boolean => candidate.id === idOrName || candidate.name === idOrName;
  const project = projects.find(isNamed);
  if (project !== undefined) return project;

  return new CapabilityError(`There is no project "${idOrName}". Use workos.project.list to see them.`);
};

import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsHost } from "@work-os/sdk/WorkOsHost";

/** A project's id from its id or exact name. */
export const findProjectId = async (workos: WorkOsHost, idOrName: string): Promise<string | CapabilityError> => {
  const projects = await workos.listProjects();
  if (projects instanceof CapabilityError) return projects;

  const project = projects.find((candidate) => candidate.id === idOrName || candidate.name === idOrName);
  if (project === undefined) return new CapabilityError(`There is no project "${idOrName}". Use workos.project.list to see them.`);
  return project.id;
};

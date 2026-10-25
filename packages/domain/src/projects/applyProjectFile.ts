import type { Project } from "./Project.ts";
import type { ProjectFile } from "./ProjectFile.ts";

/** D74: the database row gives the project its id and workspace; PROJECT.md gives it everything else. */
export const applyProjectFile = (project: Project, file: ProjectFile): Project => ({
  ...project,
  name: file.name,
  location: { runnerId: file.machine, path: file.folder },
  environmentId: file.environmentId,
  connectionIds: Object.values(file.connections),
  settings: file.routing,
  standards: file.standards,
});

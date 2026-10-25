import type { ProjectFileStore } from "@work-os/core/projects/ProjectFileStore";
import type { ProjectFile } from "@work-os/domain/projects/ProjectFile";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { rm } from "fs/promises";
import { join } from "path";

import { readTextFile } from "../files/readTextFile.ts";
import { commitAll } from "../git/commitAll.ts";
import { formatProjectFile } from "./formatProjectFile.ts";
import { parseProjectFile } from "./parseProjectFile.ts";
import { projectFilePath } from "./projectFilePath.ts";
import { LEGACY_SUMMARY_FILE } from "./projectFiles.constants.ts";
import { readKnowledgeNote } from "./readKnowledgeNote.ts";
import { writePackageFiles } from "./writePackageFiles.ts";

type ProjectFilesOptions = {
  readonly workspacesDirectory: string;
  readonly onPackageChanged: (workspaceId: string) => void;
};

export const createProjectFiles = (options: ProjectFilesOptions): ProjectFileStore => {
  const directoryOf = (workspaceId: string): string => join(options.workspacesDirectory, workspaceId);

  const save = async (workspaceId: string, file: ProjectFile, message: string): Promise<WorkOsError | undefined> => {
    const directory = directoryOf(workspaceId);
    const written = await writePackageFiles(directory, { [projectFilePath(file.id)]: formatProjectFile(file) });
    if (written instanceof WorkOsError) return written;

    const committed = await commitAll(directory, message);
    if (committed instanceof WorkOsError) return committed;
    options.onPackageChanged(workspaceId);
    return undefined;
  };

  const readText = async (workspaceId: string, projectId: string) => readTextFile(join(directoryOf(workspaceId), projectFilePath(projectId)));

  return {
    readProjectFile: async (workspaceId, projectId) => {
      const text = await readText(workspaceId, projectId);
      if (text instanceof NotFoundError) return null;
      if (text instanceof WorkOsError) return text;
      return parseProjectFile(text, projectFilePath(projectId));
    },
    saveProjectFile: save,
    readProjectFileText: readText,
    saveProjectFileText: async (workspaceId, projectId, text) => {
      const file = parseProjectFile(text, projectFilePath(projectId));
      if (file instanceof WorkOsError) return file;
      if (file.id !== projectId) return new InvalidRequestError(`PROJECT.md must keep id: ${projectId}.`);

      const saved = await save(workspaceId, file, `Edit PROJECT.md of ${file.name}`);
      return saved instanceof WorkOsError ? saved : file;
    },
    adoptProjectFile: async (workspaceId, file) => {
      const directory = directoryOf(workspaceId);
      const existing = await readText(workspaceId, file.id);
      if (!(existing instanceof WorkOsError)) return false;

      const legacyPath = `projects/${file.id}/${LEGACY_SUMMARY_FILE}`;
      const legacy = await readKnowledgeNote(directory, legacyPath);
      const summary = legacy === null ? file.summary : { markdown: legacy.markdown, sources: legacy.sources, savedAt: legacy.savedAt };
      const written = await writePackageFiles(directory, { [projectFilePath(file.id)]: formatProjectFile({ ...file, summary }) });
      if (written instanceof WorkOsError) return written;
      const removed = await tryCatchAsync(() => rm(join(directory, legacyPath), { force: true }));
      if (removed instanceof WorkOsError) return removed;

      const committed = await commitAll(directory, `Move ${file.name} into PROJECT.md (D74)`);
      return committed instanceof WorkOsError ? committed : true;
    },
  };
};

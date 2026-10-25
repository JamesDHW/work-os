import type { ProjectKnowledgeStore } from "@work-os/core/projects/ProjectKnowledgeStore";
import type { KnowledgeNote } from "@work-os/domain/projects/ProjectKnowledge";
import { SUMMARY_SOURCE_LIMIT } from "@work-os/domain/projects/projectSummary.constants";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { listFilePaths } from "../files/listFilePaths.ts";
import { readTextFile } from "../files/readTextFile.ts";
import { commitAll } from "../git/commitAll.ts";
import { formatKnowledgeNote } from "./formatKnowledgeNote.ts";
import { formatProjectFile } from "./formatProjectFile.ts";
import { parseProjectFile } from "./parseProjectFile.ts";
import { projectFilePath } from "./projectFilePath.ts";
import { LEGACY_SUMMARY_FILE } from "./projectFiles.constants.ts";
import { readKnowledgeNote } from "./readKnowledgeNote.ts";
import { writePackageFiles } from "./writePackageFiles.ts";

type ProjectKnowledgeOptions = {
  readonly workspacesDirectory: string;
  readonly onPackageChanged: (workspaceId: string) => void;
};

// D56: project knowledge lives server-side in the workspace package, so it is diffable Git history and never written
// into a repository other people share. D74: the summary is the body of PROJECT.md; a project from before phase 3 that
// has not been moved yet keeps its `summary.md`.
export const createProjectKnowledge = (options: ProjectKnowledgeOptions): ProjectKnowledgeStore => {
  const directoryOf = (workspaceId: string): string => join(options.workspacesDirectory, workspaceId);

  return {
    readProjectKnowledge: async (workspaceId, projectId) => {
      const directory = directoryOf(workspaceId);
      const notePaths = (await listFilePaths(directory, `projects/${projectId}/notes`)).filter((path) => path.endsWith(".md"));
      const [summary, notes] = await Promise.all([readSummary(directory, projectId), Promise.all(notePaths.map((path) => readKnowledgeNote(directory, path)))]);
      return { summary, notes: notes.filter((note) => note !== null) };
    },
    saveProjectSummary: async (input) => {
      const directory = directoryOf(input.workspaceId);
      const previous = await readSummary(directory, input.projectId);
      const sources = [input.source, ...(previous?.sources ?? [])].slice(0, SUMMARY_SOURCE_LIMIT);
      const files = await summaryFiles(directory, input.projectId, { markdown: input.markdown, sources, savedAt: input.savedAt });
      if (files instanceof WorkOsError) return files;
      const written = await writePackageFiles(directory, files);
      if (written instanceof WorkOsError) return written;

      const revision = await commitAll(directory, `Update the summary of project ${input.projectId}`);
      if (revision instanceof WorkOsError) return revision;
      options.onPackageChanged(input.workspaceId);
      return undefined;
    },
  };
};

type Summary = {
  readonly markdown: string;
  readonly sources: KnowledgeNote["sources"];
  readonly savedAt: string;
};

const readSummary = async (directory: string, projectId: string): Promise<KnowledgeNote | null> => {
  const text = await readTextFile(join(directory, projectFilePath(projectId)));
  if (text instanceof WorkOsError) return readKnowledgeNote(directory, `projects/${projectId}/${LEGACY_SUMMARY_FILE}`);

  const file = parseProjectFile(text, projectFilePath(projectId));
  if (file instanceof WorkOsError) return null;
  return { path: projectFilePath(projectId), name: file.name, markdown: file.summary.markdown, sources: file.summary.sources, savedAt: file.summary.savedAt };
};

const summaryFiles = async (directory: string, projectId: string, summary: Summary): Promise<Readonly<Record<string, string>> | WorkOsError> => {
  const text = await readTextFile(join(directory, projectFilePath(projectId)));
  if (text instanceof WorkOsError) return { [`projects/${projectId}/${LEGACY_SUMMARY_FILE}`]: formatKnowledgeNote(summary.markdown, summary.sources, summary.savedAt) };

  const file = parseProjectFile(text, projectFilePath(projectId));
  if (file instanceof WorkOsError) return file;
  return { [projectFilePath(projectId)]: formatProjectFile({ ...file, summary }) };
};

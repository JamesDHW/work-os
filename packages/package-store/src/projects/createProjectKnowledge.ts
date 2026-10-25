import type { ProjectKnowledgeStore } from "@work-os/core/projects/ProjectKnowledgeStore";
import { SUMMARY_SOURCE_LIMIT } from "@work-os/domain/projects/projectSummary.constants";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { listFilePaths } from "../files/listFilePaths.ts";
import { commitAll } from "../git/commitAll.ts";
import { formatKnowledgeNote } from "./formatKnowledgeNote.ts";
import { readKnowledgeNote } from "./readKnowledgeNote.ts";
import { writePackageFiles } from "./writePackageFiles.ts";

type ProjectKnowledgeOptions = {
  readonly workspacesDirectory: string;
  readonly onPackageChanged: (workspaceId: string) => void;
};

const summaryPath = (projectId: string): string => `projects/${projectId}/summary.md`;

// D56: project knowledge lives server-side in the workspace package, so it is diffable Git history and never written
// into a repository other people share.
export const createProjectKnowledge = (options: ProjectKnowledgeOptions): ProjectKnowledgeStore => {
  const directoryOf = (workspaceId: string): string => join(options.workspacesDirectory, workspaceId);

  return {
    readProjectKnowledge: async (workspaceId, projectId) => {
      const directory = directoryOf(workspaceId);
      const notePaths = (await listFilePaths(directory, `projects/${projectId}/notes`)).filter((path) => path.endsWith(".md"));
      const [summary, notes] = await Promise.all([readKnowledgeNote(directory, summaryPath(projectId)), Promise.all(notePaths.map((path) => readKnowledgeNote(directory, path)))]);
      return { summary, notes: notes.filter((note) => note !== null) };
    },
    saveProjectSummary: async (input) => {
      const directory = directoryOf(input.workspaceId);
      const previous = await readKnowledgeNote(directory, summaryPath(input.projectId));
      const sources = [input.source, ...(previous?.sources ?? [])].slice(0, SUMMARY_SOURCE_LIMIT);
      const written = await writePackageFiles(directory, { [summaryPath(input.projectId)]: formatKnowledgeNote(input.markdown, sources, input.savedAt) });
      if (written instanceof WorkOsError) return written;

      const revision = await commitAll(directory, `Update the summary of project ${input.projectId}`);
      if (revision instanceof WorkOsError) return revision;
      options.onPackageChanged(input.workspaceId);
      return undefined;
    },
  };
};

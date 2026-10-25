import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import type { WorkOsHost } from "@work-os/sdk/WorkOsHost";
import { z } from "zod";

import { formatMemoryNote, withCallerSource } from "./formatMemoryNote.ts";
import { MEMORY_NAME_PATTERN, OBSERVATION_LIST_LIMIT } from "./home.constants.ts";

const findProjectId = async (workos: WorkOsHost, idOrName: string): Promise<string | CapabilityError> => {
  const projects = await workos.listProjects();
  if (projects instanceof CapabilityError) return projects;

  const project = projects.find((candidate) => candidate.id === idOrName || candidate.name === idOrName);
  if (project === undefined) return new CapabilityError(`There is no project "${idOrName}". Use workos.project.list to see them.`);
  return project.id;
};

export const readProjectSummaryCapability = defineCapability({
  id: "workos.project.summary.read",
  connectionKind: "",
  description: "Read a project's summary (kept up to date after every run) and the names of its notes. Target: the project's id or name.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const projectId = await findProjectId(context.workos, context.target);
    if (projectId instanceof CapabilityError) return projectId;

    const [summary, notes] = await Promise.all([
      context.workspaceFiles.readFile(`projects/${projectId}/summary.md`),
      context.workspaceFiles.listFiles("projects"),
    ]);
    const summaryText = summary instanceof CapabilityError ? "There is no summary yet; one is written when a run in the project completes." : summary;
    const noteNames = notes instanceof CapabilityError ? [] : notes.filter((path) => path.startsWith(`projects/${projectId}/notes/`));
    return `${summaryText}\n\nNotes: ${noteNames.length === 0 ? "none" : noteNames.join(", ")}`;
  },
});

const NoteNameSchema = z.string().regex(MEMORY_NAME_PATTERN);

export const saveProjectNoteCapability = defineCapability({
  id: "workos.project.note.save",
  connectionKind: "",
  description:
    "Save a fact about a project as a note, replacing any note of that name. Target: the project's id or name. Arguments: name (lowercase words joined by hyphens), markdown, and quote (the line it rests on).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["markdown"],
  argumentsSchema: z.object({ name: z.string(), markdown: z.string().min(1), quote: z.string().default("") }),
  execute: async (context) => {
    const name = NoteNameSchema.safeParse(context.arguments.name.replace(/\//gu, "-"));
    if (!name.success) return new CapabilityError("Name the note with lowercase words joined by hyphens, such as release-process.");
    const projectId = await findProjectId(context.workos, context.target);
    if (projectId instanceof CapabilityError) return projectId;

    const sources = withCallerSource([], context.workos.caller, context.arguments.quote);
    const note = formatMemoryNote(context.arguments.markdown, sources, new Date().toISOString());
    const revision = await context.workspaceFiles.writeFiles({ [`projects/${projectId}/notes/${name.data}.md`]: note }, `Note ${name.data} on project ${projectId}`);
    if (revision instanceof CapabilityError) return revision;
    return `Saved note ${name.data} on the project (revision ${revision}).`;
  },
});

export const listObservationsCapability = defineCapability({
  id: "workos.observation.list",
  connectionKind: "",
  description: `What went wrong or was corrected (refused calls, failed checks, rejected reviews, edits to approvals, autonomy changes), newest first, at most ${OBSERVATION_LIST_LIMIT}. Target: a standard id, or empty for all.`,
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const standardId = context.target.trim().length === 0 ? undefined : context.target.trim();
    const observations = await context.workos.listObservations({ standardId, limit: OBSERVATION_LIST_LIMIT });
    if (observations instanceof CapabilityError) return observations;
    return observations.length === 0 ? "No observations yet." : JSON.stringify(observations, null, 2);
  },
});

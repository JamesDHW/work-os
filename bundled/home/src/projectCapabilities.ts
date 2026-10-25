import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { findNoteTopics } from "./findNoteTopics.ts";
import { formatSkillFile } from "./formatSkillFile.ts";
import { ROUTING_NAME_PATTERN } from "./home.constants.ts";

export const bindStandardCapability = defineCapability({
  id: "workos.project.standard.bind",
  connectionKind: "",
  description:
    "Bind a standard to a project (D73): the standard stays in the workspace, and this project runs it with its own parameters. Target: the project's id or name. Arguments: standardId, and optionally checks (commands that replace the standard's), egress (extra hosts or group:<name>) and criteria (lines that hold only here). A standard bound to one project is that project's own.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["criteria"],
  argumentsSchema: z.object({
    standardId: z.string().min(1),
    checks: z.array(z.string().min(1)).optional(),
    egress: z.array(z.string().min(1)).optional(),
    criteria: z.string().optional(),
  }),
  execute: async (context) => context.workos.bindStandard({ project: context.target, ...context.arguments }),
});

export const listSkillCandidatesCapability = defineCapability({
  id: "workos.skill.candidates",
  connectionKind: "",
  description:
    "Note topics that appear in two or more projects' notes — the signal that a procedure has become reusable and could be a workspace skill (D73). Each with the notes it appears in. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const paths = await context.workspaceFiles.listFiles("projects");
    if (paths instanceof CapabilityError) return paths;
    const topics = findNoteTopics(paths).filter((topic) => topic.notePaths.length >= 2);
    return topics.length === 0 ? "No note topic appears in more than one project yet." : JSON.stringify(topics, null, 2);
  },
});

const SkillNameSchema = z.string().regex(ROUTING_NAME_PATTERN);

export const promoteSkillCapability = defineCapability({
  id: "workos.skill.promote",
  connectionKind: "",
  description:
    "Promote a procedure that recurs across projects to a workspace skill: writes skills/<name>/SKILL.md citing the project notes it came from (D57). Target: the skill name (lowercase words joined by hyphens). Arguments: description (one line), markdown (the procedure), notes (the note paths it rests on).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["description", "markdown"],
  argumentsSchema: z.object({ description: z.string().min(1).max(300), markdown: z.string().min(1), notes: z.array(z.string().min(1)).min(1) }),
  execute: async (context) => {
    const name = SkillNameSchema.safeParse(context.target);
    if (!name.success) return new CapabilityError("Name the skill with lowercase words joined by hyphens, such as release-process.");

    const skill = formatSkillFile({ name: name.data, ...context.arguments }, new Date().toISOString());
    const revision = await context.workspaceFiles.writeFiles({ [`skills/${name.data}/SKILL.md`]: skill }, `Promote ${name.data} to a skill`);
    return revision instanceof CapabilityError ? revision : `Saved skill ${name.data} (revision ${revision}).`;
  },
});

import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { RUN_LIST_LIMIT } from "./home.constants.ts";

const asJson = (value: unknown): string => JSON.stringify(value, null, 2);

export const startRunCapability = defineCapability({
  id: "workos.run.start",
  connectionKind: "",
  description: "Start a run of a standard in a project. Target: the standard id. Arguments: project (its id or name) and prompt. The user approves, and may edit, both.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["project", "prompt"],
  argumentsSchema: z.object({ project: z.string().min(1), prompt: z.string().min(1) }),
  execute: async (context) => {
    const runId = await context.workos.startRun({ standardId: context.target, project: context.arguments.project, prompt: context.arguments.prompt });
    if (runId instanceof CapabilityError) return runId;

    return `Started run ${runId}.`;
  },
});

export const listRunsCapability = defineCapability({
  id: "workos.run.list",
  connectionKind: "",
  description: `The workspace's most recent runs (up to ${RUN_LIST_LIMIT}), newest first, with status and summary. Target: empty.`,
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const runs = await context.workos.listRuns(RUN_LIST_LIMIT);
    return runs instanceof CapabilityError ? runs : asJson(runs);
  },
});

export const listInboxCapability = defineCapability({
  id: "workos.inbox.list",
  connectionKind: "",
  description: "Open inbox items: questions, approvals and reviews waiting for the user. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const inboxItems = await context.workos.listInbox();
    return inboxItems instanceof CapabilityError ? inboxItems : asJson(inboxItems);
  },
});

export const listProjectsCapability = defineCapability({
  id: "workos.project.list",
  connectionKind: "",
  description: "The workspace's projects with their ids. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const projects = await context.workos.listProjects();
    return projects instanceof CapabilityError ? projects : asJson(projects);
  },
});

export const listStandardsCapability = defineCapability({
  id: "workos.standard.list",
  connectionKind: "",
  description: "The workspace's standards: id, what each describes and its autonomy. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const standards = await context.workos.listStandards();
    return standards instanceof CapabilityError ? standards : asJson(standards);
  },
});

export const readUsageCapability = defineCapability({
  id: "workos.usage.read",
  connectionKind: "",
  description: "Model usage over the last days (default 30): calls, tokens and estimated cost per provider and per standard. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ days: z.coerce.number().int().min(1).max(365).default(30) }),
  execute: async (context) => {
    const usage = await context.workos.readUsage(context.arguments.days);
    return usage instanceof CapabilityError ? usage : asJson(usage);
  },
});

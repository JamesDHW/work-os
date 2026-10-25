import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { findProjectId } from "./findProjectId.ts";
import { formatMemoryNote, withCallerSource } from "./formatMemoryNote.ts";
import { DAY_MILLISECONDS, FILTER_FIELDS, FILTER_OPERATORS, ROUTING_FOLDER, ROUTING_NAME_PATTERN, SIGNAL_LIST_DEFAULT, SIGNAL_LIST_MAXIMUM } from "./home.constants.ts";

export const listSignalsCapability = defineCapability({
  id: "workos.signal.list",
  connectionKind: "",
  description:
    "What the connected services saw recently (GitHub, Slack, email, calendar), newest first. Target: empty. Arguments: source (optional, such as slack), limit (default 20), unrouted (true for only the origins no project claims, with a count each).",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({
    source: z.string().optional(),
    limit: z.number().int().min(1).max(SIGNAL_LIST_MAXIMUM).default(SIGNAL_LIST_DEFAULT),
    unrouted: z.boolean().default(false),
  }),
  execute: async (context) => {
    const { source, limit, unrouted } = context.arguments;
    if (unrouted) {
      const origins = await context.workos.listUnroutedOrigins();
      return origins instanceof CapabilityError ? origins : JSON.stringify(origins, null, 2);
    }

    const signals = await context.workos.listSignals({ source, limit });
    return signals instanceof CapabilityError ? signals : JSON.stringify(signals, null, 2);
  },
});

export const readAgendaCapability = defineCapability({
  id: "workos.agenda.read",
  connectionKind: "",
  description: "What the connected calendars have between two times (ISO 8601). Target: empty. Arguments: from, to (default: the next 24 hours). Today's calendar already comes with each message.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ from: z.string().optional(), to: z.string().optional() }),
  execute: async (context) => {
    const now = new Date().toISOString();
    const from = context.arguments.from ?? now;
    const dayLater = new Date(Date.parse(from) + DAY_MILLISECONDS).toISOString();
    const to = context.arguments.to ?? dayLater;
    const entries = await context.workos.listAgenda({ from, to });
    if (entries instanceof CapabilityError) return entries;
    if (entries.length === 0) return "Nothing on the calendars in that range (or no calendar is connected).";
    return JSON.stringify(entries, null, 2);
  },
});

export const leaveNoteCapability = defineCapability({
  id: "workos.inbox.note",
  connectionKind: "",
  description: "Leave an FYI item in the inbox for the person to read when they look; nothing waits on it and nothing outside work-os changes. Target: empty. Arguments: title (one line), text (markdown), url (optional).",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ title: z.string().min(1).max(200), text: z.string().min(1).max(20_000), url: z.string().url().optional() }),
  execute: async (context) => {
    const { title, text, url } = context.arguments;
    const inboxItemId = await context.workos.leaveNote({ title, text, url: url ?? null });
    return inboxItemId instanceof CapabilityError ? inboxItemId : `Left "${title}" in the inbox.`;
  },
});

export const readStandardRecordCapability = defineCapability({
  id: "workos.standard.record",
  connectionKind: "",
  description: "A standard's autonomy and how its last ten runs went: reviewed, accepted, and how often a person stepped in, by kind. Target: the standard id.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const record = await context.workos.readStandardRecord(context.target);
    return record instanceof CapabilityError ? record : JSON.stringify(record, null, 2);
  },
});

export const proposeAutonomyCapability = defineCapability({
  id: "workos.standard.autonomy.set",
  connectionKind: "",
  description:
    "Propose changing a standard's autonomy (observe, draft, supervised, trusted) — one rung at a time, and only when its record supports it. Target: the standard id. Arguments: autonomy, reason (cite the record from workos.standard.record). The person sees it and decides; you never change it yourself.",
  effect: "irreversible",
  executionSite: "server",
  editableFields: ["autonomy"],
  argumentsSchema: z.object({ autonomy: z.enum(["observe", "draft", "supervised", "trusted"]), reason: z.string().min(1) }),
  execute: async (context) => context.workos.setStandardAutonomy(context.target, context.arguments.autonomy),
});

export const saveRoutingRuleCapability = defineCapability({
  id: "workos.routing.save",
  connectionKind: "",
  description:
    "Propose that signals from one origin belong to a project; once approved, later signals from it are placed there without asking. Target: the rule name (lowercase words joined by hyphens, such as slack-general). Arguments: source (such as slack), field (repository, channel or from), operator (equals, contains or matches; default equals), value (such as the channel id, or @example.com for a sender domain), project (id or name), markdown (why, in a sentence), quote (the line it rests on).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["project", "markdown"],
  argumentsSchema: z.object({
    source: z.string().min(1),
    field: z.enum(FILTER_FIELDS),
    operator: z.enum(FILTER_OPERATORS).default("equals"),
    value: z.string().min(1),
    project: z.string().min(1),
    markdown: z.string().min(1),
    quote: z.string().default(""),
  }),
  execute: async (context) => {
    if (!ROUTING_NAME_PATTERN.test(context.target)) return new CapabilityError("Name the rule with lowercase words joined by hyphens, such as slack-general.");

    const { source, field, operator, value, project, markdown, quote } = context.arguments;
    const projectId = await findProjectId(context.workos, project);
    if (projectId instanceof CapabilityError) return projectId;

    const route = ["route:", `  source: ${JSON.stringify(source)}`, `  field: ${field}`, `  operator: ${operator}`, `  value: ${JSON.stringify(value)}`, `  project: ${JSON.stringify(projectId)}`];
    const note = formatMemoryNote(markdown, withCallerSource([], context.workos.caller, quote), new Date().toISOString(), route);
    const revision = await context.workspaceFiles.writeFiles({ [`${ROUTING_FOLDER}/${context.target}.md`]: note }, `Route ${source} ${field} ${value} to ${projectId}`);
    if (revision instanceof CapabilityError) return revision;

    return `Saved routing rule ${context.target}: ${source} signals where ${field} ${operator} "${value}" now go to project ${projectId}.`;
  },
});

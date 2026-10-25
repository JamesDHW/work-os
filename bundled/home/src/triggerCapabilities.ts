import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import type { WorkOsSignalFilter, WorkOsTriggerWhen } from "@work-os/sdk/WorkOsHost";
import { z } from "zod";

import { FILTER_FIELDS, FILTER_OPERATORS } from "./home.constants.ts";

const WhenFields = {
  cron: z.string().optional(),
  source: z.string().optional(),
  signalKinds: z.array(z.string()).default([]),
  filters: z
    .array(z.object({ field: z.enum(FILTER_FIELDS), operator: z.enum(FILTER_OPERATORS), value: z.string() }))
    .default([])
    .describe("Every filter must hold. Fields: repository, channel, from, subject, labels, isDirect, mentionsMe. Operators: equals, contains (both ignore case), matches (a regular expression)."),
};

type WhenArguments = {
  readonly cron?: string | undefined;
  readonly source?: string | undefined;
  readonly signalKinds: readonly string[];
  readonly filters: readonly WorkOsSignalFilter[];
};

const toWhen = (fields: WhenArguments): WorkOsTriggerWhen | CapabilityError => {
  if (fields.cron !== undefined) return { kind: "schedule", cron: fields.cron };
  if (fields.source !== undefined) return { kind: "event", source: fields.source, signalKinds: fields.signalKinds, filters: fields.filters };

  return new CapabilityError("Give either cron (a schedule such as 0 9 * * 1) or source (such as github) with signalKinds.");
};

export const listTriggersCapability = defineCapability({
  id: "workos.trigger.list",
  connectionKind: "",
  description: "The workspace's triggers: what each runs, when, under which autonomy, and when it fires next. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const triggers = await context.workos.listTriggers();
    return triggers instanceof CapabilityError ? triggers : JSON.stringify(triggers, null, 2);
  },
});

export const createTriggerCapability = defineCapability({
  id: "workos.trigger.create",
  connectionKind: "",
  description:
    "Create a trigger that runs a standard on a schedule or when a source sees something. Target: the standard id. Arguments: name, project (id or name), autonomy (observe, draft, supervised or trusted; default draft), promptTemplate (may use {{signal.title}} and {{signal.url}}), and cron, or source with signalKinds and optional filters. Always asks.",
  effect: "irreversible",
  executionSite: "server",
  editableFields: ["name", "promptTemplate", "cron"],
  argumentsSchema: z.object({
    name: z.string().min(1),
    project: z.string().min(1),
    autonomy: z.string().default("draft"),
    promptTemplate: z.string().min(1),
    ...WhenFields,
  }),
  execute: async (context) => {
    const when = toWhen(context.arguments);
    if (when instanceof CapabilityError) return when;

    const { name, project, autonomy, promptTemplate } = context.arguments;
    const triggerId = await context.workos.createTrigger({ name, standardId: context.target, project, autonomy, promptTemplate, when });
    return triggerId instanceof CapabilityError ? triggerId : `Created trigger ${name} (${triggerId}).`;
  },
});

export const updateTriggerCapability = defineCapability({
  id: "workos.trigger.update",
  connectionKind: "",
  description: "Change a trigger: any of name, project, autonomy, promptTemplate, isEnabled, and cron or source with signalKinds. Target: the trigger id. Always asks.",
  effect: "irreversible",
  executionSite: "server",
  editableFields: ["name", "promptTemplate", "cron"],
  argumentsSchema: z.object({
    name: z.string().min(1).optional(),
    project: z.string().min(1).optional(),
    autonomy: z.string().optional(),
    promptTemplate: z.string().min(1).optional(),
    isEnabled: z.boolean().optional(),
    ...WhenFields,
  }),
  execute: async (context) => {
    const { cron, source, signalKinds, filters, ...fields } = context.arguments;
    const hasNewWhen = cron !== undefined || source !== undefined;
    const when = hasNewWhen ? toWhen({ cron, source, signalKinds, filters }) : undefined;
    if (when instanceof CapabilityError) return when;

    const definedFields = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    const updated = await context.workos.updateTrigger(context.target, { ...definedFields, ...(when === undefined ? {} : { when }) });
    return updated instanceof CapabilityError ? updated : `Updated trigger ${updated}.`;
  },
});

export const deleteTriggerCapability = defineCapability({
  id: "workos.trigger.delete",
  connectionKind: "",
  description: "Delete a trigger. Target: the trigger id. Always asks.",
  effect: "irreversible",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const deleted = await context.workos.deleteTrigger(context.target);
    return deleted instanceof CapabilityError ? deleted : `Deleted trigger ${deleted}.`;
  },
});

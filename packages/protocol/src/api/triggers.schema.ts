import { MAXIMUM_SIGNAL_FILTERS } from "@work-os/domain/triggers/signalFilters.constants";
import { z } from "zod";

import { InboxItemIdSchema, ProjectIdSchema, RunIdSchema, SignalIdSchema, StandardIdSchema, TriggerIdSchema, UserIdSchema } from "../common/identifiers.schema.ts";
import { OpaqueJsonObjectSchema } from "../common/json.schema.ts";
import { AutonomySchema } from "../package/standardFrontmatter.schema.ts";
import { SignalFilterSchema } from "./signalFilter.schema.ts";

export const TriggerWhenSchema = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("schedule"), cron: z.string().min(9).max(100) }),
    z.object({
      kind: z.literal("event"),
      source: z.string().min(1).max(100), signalKinds: z.array(z.string().min(1).max(100)).max(20),
      filters: z.array(SignalFilterSchema).max(MAXIMUM_SIGNAL_FILTERS).default([]),
    }),
  ])
  .meta({ id: "TriggerWhen" });

export const TriggerSchema = z
  .object({
    id: TriggerIdSchema,
    name: z.string(),
    standardId: StandardIdSchema,
    projectId: ProjectIdSchema,
    autonomy: AutonomySchema,
    promptTemplate: z.string(),
    when: TriggerWhenSchema,
    isEnabled: z.boolean(),
    createdBy: UserIdSchema,
    createdAt: z.string(),
    lastFiredAt: z.string().nullable(),
    description: z.string(),
    nextFireAt: z.string().nullable(),
    firingCount: z.number().int(),
  })
  .meta({ id: "Trigger" });

const triggerFields = {
  name: z.string().min(1).max(100),
  standardId: StandardIdSchema,
  projectId: ProjectIdSchema,
  autonomy: AutonomySchema,
  promptTemplate: z.string().min(1).max(20_000),
  when: TriggerWhenSchema,
  isEnabled: z.boolean(),
};

export const CreateTriggerRequestSchema = z.object(triggerFields).meta({ id: "CreateTriggerRequest" });

export const UpdateTriggerRequestSchema = z.object(triggerFields).partial().meta({ id: "UpdateTriggerRequest" });

export const PreviewTriggerRequestSchema = z
  .object({ name: z.string().max(100), when: TriggerWhenSchema, promptTemplate: z.string().max(20_000) })
  .meta({ id: "PreviewTriggerRequest" });

export const TriggerPreviewSchema = z
  .object({
    description: z.string(),
    nextFireTimes: z.array(z.string()),
    prompt: z.string(),
    problem: z.string().nullable(),
    checkedSignalCount: z.number().int(),
    matchingSignals: z.array(z.object({ id: SignalIdSchema, kind: z.string(), title: z.string(), occurredAt: z.string() })),
  })
  .meta({ id: "TriggerPreview" });

export const TriggerFiringSchema = z
  .object({
    id: z.string(),
    triggerId: TriggerIdSchema,
    signalId: SignalIdSchema.nullable(),
    runId: RunIdSchema.nullable(),
    inboxItemId: InboxItemIdSchema.nullable(),
    outcome: z.enum(["started", "observed", "failed"]),
    message: z.string().nullable(),
    firedAt: z.string(),
  })
  .meta({ id: "TriggerFiring" });

export const SignalSchema = z
  .object({
    id: SignalIdSchema,
    source: z.string(),
    kind: z.string(),
    externalId: z.string(),
    title: z.string(),
    url: z.string().nullable(),
    projectId: ProjectIdSchema.nullable(),
    payload: OpaqueJsonObjectSchema,
    occurredAt: z.string(),
    seenAt: z.string(),
  })
  .meta({ id: "Signal" });

export const TriggerSourceSchema = z
  .object({
    id: z.string(),
    connectionKind: z.string(),
    description: z.string(),
    signalKinds: z.array(z.object({ kind: z.string(), description: z.string() })),
    intervalSeconds: z.number().int(),
  })
  .meta({ id: "TriggerSource" });

export const UnroutedOriginSchema = z
  .object({ source: z.string(), filter: SignalFilterSchema, signalCount: z.number().int(), lastTitle: z.string(), lastSeenAt: z.string() })
  .meta({ id: "UnroutedOrigin" });

export const AgendaEntrySchema = z
  .object({
    id: z.string(),
    sourceId: z.string(),
    title: z.string(),
    startsAt: z.string(),
    endsAt: z.string(),
    isAllDay: z.boolean(),
    origin: z.string(),
    location: z.string().nullable(),
    url: z.string().nullable(),
  })
  .meta({ id: "AgendaEntry" });

export const AgendaQuerySchema = z.object({ from: z.iso.datetime({ offset: true }), to: z.iso.datetime({ offset: true }) });

export const TriggerParamsSchema = z.object({ triggerId: TriggerIdSchema });

export const SignalListQuerySchema = z.object({ source: z.string().optional() });

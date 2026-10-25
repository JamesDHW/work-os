import { z } from "zod";
import type { RunState } from "@work-os/domain/runs/RunState";
import type { RunTrigger } from "@work-os/domain/runs/RunTrigger";

import { CapabilityIdSchema, ProjectIdSchema, RunIdSchema, SignalIdSchema, StandardIdSchema, TriggerIdSchema } from "../common/identifiers.schema.ts";
import { OpaqueJsonObjectSchema } from "../common/json.schema.ts";
import { ThinkingLevelSchema } from "../package/agentFrontmatter.schema.ts";
import { ConversationSettingsSchema } from "./conversations.schema.ts";

export const RunStateSchema = z
  .discriminatedUnion("status", [
    z.object({ status: z.literal("preparing") }),
    z.object({ status: z.literal("running") }),
    z.object({ status: z.literal("waiting"), reason: z.enum(["approval", "question", "input", "runnerOffline"]) }),
    z.object({ status: z.literal("checking") }),
    z.object({ status: z.literal("reviewing") }),
    z.object({ status: z.literal("completed"), outcome: z.enum(["accepted", "rejected", "unreviewed"]) }),
    z.object({ status: z.literal("failed"), message: z.string() }),
    z.object({ status: z.literal("stopped") }),
  ])
  .meta({ id: "RunState" }) satisfies z.ZodType<RunState>;

export const RunTriggerSchema = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("manual") }),
    z.object({ kind: z.literal("schedule"), triggerId: TriggerIdSchema, name: z.string() }),
    z.object({ kind: z.literal("event"), triggerId: TriggerIdSchema, name: z.string(), source: z.string(), signalId: SignalIdSchema.nullable() }),
    z.object({ kind: z.literal("homeAgent"), conversationId: z.string() }),
  ])
  .meta({ id: "RunTrigger" }) satisfies z.ZodType<RunTrigger>;

export const RunSummarySchema = z
  .object({
    id: RunIdSchema,
    projectId: ProjectIdSchema,
    standardId: StandardIdSchema,
    prompt: z.string(),
    trigger: RunTriggerSchema,
    state: RunStateSchema,
    summary: z.string().nullable(),
    /** Input and output tokens of every model call so far (D60); 0 in single-run responses, which do not count them. */
    totalTokens: z.number().int(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .meta({ id: "RunSummary" });

export const UsageTotalsSchema = z
  .object({
    calls: z.number().int(),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
    cacheReadTokens: z.number().int(),
    cacheWriteTokens: z.number().int(),
    cost: z.number(),
  })
  .meta({ id: "UsageTotals" });

export const ModelCallSchema = z
  .object({
    id: z.string(),
    provider: z.string(),
    model: z.string(),
    thinkingLevel: ThinkingLevelSchema.nullable().describe("The thinking level the call ran with (D78); null for calls before 2026-10-25."),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
    cacheReadTokens: z.number().int(),
    cacheWriteTokens: z.number().int(),
    cost: z.number(),
    calledAt: z.string(),
  })
  .meta({ id: "ModelCall" });

export const RunUsageSchema = z.object({ calls: z.array(ModelCallSchema), totals: UsageTotalsSchema }).meta({ id: "RunUsage" });

export const ProviderUsageSchema = UsageTotalsSchema.extend({ provider: z.string() }).meta({ id: "ProviderUsage" });

export const UsageQuerySchema = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) });

export const TranscriptEntrySchema = z
  .object({
    id: z.string(),
    role: z.enum(["user", "assistant", "tool", "setting"]).describe("setting: a change of model or effort in the composer (D78)."),
    text: z.string(),
    toolName: z.string().nullable(),
    isError: z.boolean(),
  })
  .meta({ id: "TranscriptEntry" });

export const ChangedFileSchema = z
  .object({ path: z.string(), change: z.enum(["added", "modified", "deleted"]) })
  .meta({ id: "ChangedFile" });

export const CapabilityCallRecordSchema = z
  .object({
    id: z.string(),
    capabilityId: CapabilityIdSchema,
    target: z.string(),
    arguments: OpaqueJsonObjectSchema,
    status: z.enum(["pending", "succeeded", "failed", "refused"]),
    result: z.string().nullable(),
    createdAt: z.string(),
  })
  .meta({ id: "CapabilityCallRecord" });

export const RunDetailSchema = z
  .object({
    run: RunSummarySchema,
    spec: OpaqueJsonObjectSchema,
    transcript: z.array(TranscriptEntrySchema),
    streamingText: z.string().nullable(),
    changedFiles: z.array(ChangedFileSchema),
    diff: z.string().nullable(),
    capabilityCalls: z.array(CapabilityCallRecordSchema),
    capabilities: z.array(CapabilityIdSchema),
    settings: ConversationSettingsSchema,
  })
  .meta({ id: "RunDetail" });

export const StartRunRequestSchema = z
  .object({ projectId: ProjectIdSchema, standardId: StandardIdSchema, prompt: z.string().max(20_000) })
  .meta({ id: "StartRunRequest" });

export const SendRunMessageRequestSchema = z
  .object({ text: z.string().min(1).max(20_000), mode: z.enum(["steer", "followUp"]).default("followUp") })
  .meta({ id: "SendRunMessageRequest" });

export const AddRunCapabilityRequestSchema = z
  .object({ capabilityId: CapabilityIdSchema })
  .meta({ id: "AddRunCapabilityRequest" });

export const RunParamsSchema = z.object({ runId: RunIdSchema });
export const RunListQuerySchema = z.object({ projectId: ProjectIdSchema.optional() });

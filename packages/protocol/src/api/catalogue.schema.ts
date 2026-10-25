import { z } from "zod";

import type { AgentPreset } from "@work-os/domain/agents/AgentPreset";
import type { CapabilityDefinition } from "@work-os/domain/capabilities/CapabilityDefinition";
import type { Standard } from "@work-os/domain/standards/Standard";

import {
  AgentIdSchema,
  CapabilityIdSchema,
  EnvironmentIdSchema,
  StandardIdSchema,
} from "../common/identifiers.schema.ts";
import { OpaqueJsonObjectSchema } from "../common/json.schema.ts";
import { ThinkingLevelSchema } from "../package/agentFrontmatter.schema.ts";
import { AutonomySchema, CheckSchema, ModelTierSchema, ReviewPolicySchema } from "../package/standardFrontmatter.schema.ts";

export const StandardSchema = z
  .object({
    id: StandardIdSchema,
    describes: z.string(),
    consumer: z.string(),
    agentId: AgentIdSchema,
    skills: z.array(z.string()),
    capabilities: z.array(CapabilityIdSchema),
    egress: z.array(z.string()),
    checks: z.array(CheckSchema),
    review: ReviewPolicySchema,
    autonomy: AutonomySchema.meta({ id: "Autonomy" }),
    tier: ModelTierSchema.meta({ id: "ModelTier" }).optional(),
    inputHint: z.string().optional(),
    criteria: z.string(),
    method: z.string(),
  })
  .meta({ id: "Standard" }) satisfies z.ZodType<Standard>;

export const SaveStandardRequestSchema = StandardSchema.meta({ id: "SaveStandardRequest" });

export const AgentPresetSchema = z
  .object({
    id: AgentIdSchema,
    name: z.string(),
    model: z.string(),
    tier: ModelTierSchema.optional(),
    thinkingLevel: ThinkingLevelSchema,
    skills: z.array(z.string()),
    instructions: z.string(),
  })
  .meta({ id: "AgentPreset" }) satisfies z.ZodType<AgentPreset>;

const PolicyTestSchema = z.object({ host: z.string(), expect: z.enum(["allow", "block"]) });

export const EnvironmentSchema = z
  .object({
    id: EnvironmentIdSchema,
    devcontainer: OpaqueJsonObjectSchema,
    egress: z.array(z.string()),
    secretFiles: z.array(z.string()),
    inspectTls: z.boolean(),
    /** D77: the environment's own host groups. */
    groups: z.record(z.string(), z.array(z.string())),
    tests: z.array(PolicyTestSchema),
    /** The allowlist with every group expanded (the workspace's groups, then the environment's). */
    allowedHosts: z.array(z.string()),
    unknownGroups: z.array(z.string()),
    testResults: z.array(PolicyTestSchema.extend({ actual: z.enum(["allow", "block"]), isPassing: z.boolean() })),
  })
  .meta({ id: "Environment" });

export const HostGroupsSchema = z.record(z.string(), z.array(z.string())).meta({ id: "HostGroups" });

/** What the egress gateway reported for an environment's runs (D77), one row per host and outcome. */
export const EnvironmentRequestSchema = z
  .object({
    host: z.string(),
    outcome: z.enum(["blocked", "masked"]),
    count: z.number().int(),
    lastAt: z.string(),
    lastRunId: z.string(),
    standardId: z.string().nullable(),
  })
  .meta({ id: "EnvironmentRequest" });

export const CapabilitySchema = z
  .object({
    id: CapabilityIdSchema,
    connectionKind: z.string(),
    description: z.string(),
    effect: z.enum(["read", "reversible", "irreversible"]),
    executionSite: z.enum(["server", "runnerHost"]),
    editableFields: z.array(z.string()),
  })
  .meta({ id: "Capability" }) satisfies z.ZodType<CapabilityDefinition>;

export const StandardParamsSchema = z.object({ standardId: StandardIdSchema });

export const StandardStatsSchema = z
  .object({ standardId: StandardIdSchema, runCount: z.number().int(), acceptedCount: z.number().int(), lastRunAt: z.string(), averageTokens: z.number().int() })
  .meta({ id: "StandardStats" });

const CorrectionWindowSchema = z.object({ runCount: z.number().int(), correctionCount: z.number().int(), byKind: z.record(z.string(), z.number().int()) });

export const StandardChangeSchema = z
  .object({ revision: z.string(), savedAt: z.string(), summary: z.string(), hypothesis: z.string(), citedObservationIds: z.array(z.string()) })
  .meta({ id: "StandardChange" });

export const StandardInsightSchema = z
  .object({
    lastChange: z.union([StandardChangeSchema, z.null()]),
    before: z.union([CorrectionWindowSchema, z.null()]),
    after: z.union([CorrectionWindowSchema, z.null()]),
    recent: CorrectionWindowSchema.extend({ acceptedCount: z.number().int(), reviewedCount: z.number().int() }),
  })
  .meta({ id: "StandardInsight" });

export const StandardSignalsSchema = z.object({ standardId: z.string(), observationCount: z.number().int() }).meta({ id: "StandardSignals" });

export const SkillSchema = z.object({ name: z.string(), description: z.string(), body: z.string() }).meta({ id: "Skill" });

export const AgentParamsSchema = z.object({ agentId: AgentIdSchema });

export const EnvironmentParamsSchema = z.object({ environmentId: EnvironmentIdSchema });

export const SaveEnvironmentRequestSchema = z.object({ devcontainer: OpaqueJsonObjectSchema }).meta({ id: "SaveEnvironmentRequest" });

export const StandardSettingsSchema = z.object({ criteriaLineBudget: z.number().int() }).meta({ id: "StandardSettings" });

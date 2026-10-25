import { z } from "zod";

import type { Project } from "@work-os/domain/projects/Project";

import {
  ConnectionIdSchema,
  EnvironmentIdSchema,
  ProjectIdSchema,
  RunnerIdSchema,
  StandardIdSchema,
  WorkspaceIdSchema,
} from "../common/identifiers.schema.ts";

/** A standard the project binds, with its own parameters (D73); absent parameters fall back to the standard's. */
export const StandardBindingSchema = z
  .object({
    standardId: StandardIdSchema,
    checks: z.union([z.array(z.object({ name: z.string(), command: z.string() })), z.null()]),
    egress: z.array(z.string()),
    environmentId: z.union([EnvironmentIdSchema, z.null()]),
    criteria: z.union([z.string(), z.null()]),
  })
  .meta({ id: "StandardBinding" });

export const ProjectSchema = z
  .object({
    id: ProjectIdSchema,
    workspaceId: WorkspaceIdSchema,
    name: z.string(),
    location: z.object({ runnerId: RunnerIdSchema, path: z.string() }),
    environmentId: EnvironmentIdSchema,
    connectionIds: z.array(ConnectionIdSchema),
    settings: z.record(z.string(), z.string()),
    standards: z.array(StandardBindingSchema),
    createdAt: z.string(),
  })
  .meta({ id: "Project" }) satisfies z.ZodType<Project>;

/** Settings keys are dotted lowercase names such as `github.repository`; an empty value removes the key. */
export const SaveProjectSettingsRequestSchema = z
  .object({ settings: z.record(z.string().regex(/^[a-z][a-z0-9]*(?:\.[a-z][a-zA-Z0-9]*)+$/u), z.string().max(500)) })
  .meta({ id: "SaveProjectSettingsRequest" });

/** Which connections (per kind, the one its runs use) and which environment the project's runs get. */
export const UpdateProjectRequestSchema = z
  .object({
    connectionIds: z.array(ConnectionIdSchema).max(50).optional(),
    environmentId: EnvironmentIdSchema.optional(),
    /** Replaces the project's bindings (D73); each standard at most once. */
    standards: z.array(StandardBindingSchema).max(100).optional(),
  })
  .meta({ id: "UpdateProjectRequest" });

/** PROJECT.md as text, for the raw editor (D74). */
export const ProjectFileTextSchema = z.object({ text: z.string().max(100_000) }).meta({ id: "ProjectFileText" });

export const CreateProjectRequestSchema = z
  .object({
    name: z.string().min(1).max(100),
    runnerId: RunnerIdSchema,
    path: z.string().min(1),
    environmentId: EnvironmentIdSchema,
    connectionIds: z.array(ConnectionIdSchema).default([]),
  })
  .meta({ id: "CreateProjectRequest" });

export const ProjectParamsSchema = z.object({ projectId: ProjectIdSchema });

export const KnowledgeSourceSchema = z.object({ kind: z.string(), id: z.string(), quote: z.string() }).meta({ id: "KnowledgeSource" });

export const KnowledgeNoteSchema = z
  .object({ path: z.string(), name: z.string(), markdown: z.string(), sources: z.array(KnowledgeSourceSchema), savedAt: z.string().nullable() })
  .meta({ id: "KnowledgeNote" });

export const ProjectKnowledgeSchema = z.object({ summary: z.union([KnowledgeNoteSchema, z.null()]), notes: z.array(KnowledgeNoteSchema) }).meta({ id: "ProjectKnowledge" });

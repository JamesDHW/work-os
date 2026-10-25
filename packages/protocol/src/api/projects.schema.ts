import { z } from "zod";

import type { Project } from "@work-os/domain/projects/Project";

import {
  ConnectionIdSchema,
  EnvironmentIdSchema,
  ProjectIdSchema,
  RunnerIdSchema,
  WorkspaceIdSchema,
} from "../common/identifiers.schema.ts";

export const ProjectSchema = z
  .object({
    id: ProjectIdSchema,
    workspaceId: WorkspaceIdSchema,
    name: z.string(),
    location: z.object({ runnerId: RunnerIdSchema, path: z.string() }),
    environmentId: EnvironmentIdSchema,
    connectionIds: z.array(ConnectionIdSchema),
    settings: z.record(z.string(), z.string()),
    createdAt: z.string(),
  })
  .meta({ id: "Project" }) satisfies z.ZodType<Project>;

/** Settings keys are dotted lowercase names such as `github.repository`; an empty value removes the key. */
export const SaveProjectSettingsRequestSchema = z
  .object({ settings: z.record(z.string().regex(/^[a-z][a-z0-9]*(?:\.[a-z][a-zA-Z0-9]*)+$/u), z.string().max(500)) })
  .meta({ id: "SaveProjectSettingsRequest" });

/** Which connections (per kind, the one its runs use) and which environment the project's runs get. */
export const UpdateProjectRequestSchema = z
  .object({ connectionIds: z.array(ConnectionIdSchema).max(50).optional(), environmentId: EnvironmentIdSchema.optional() })
  .meta({ id: "UpdateProjectRequest" });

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

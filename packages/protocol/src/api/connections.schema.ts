import { z } from "zod";

import { ConnectionIdSchema } from "../common/identifiers.schema.ts";

export const ConnectionSchema = z
  .object({ id: ConnectionIdSchema, kind: z.string(), label: z.string(), createdAt: z.string() })
  .meta({ id: "Connection" });

const hasOneCredential = (request: { readonly secret?: string | undefined; readonly fields?: Readonly<Record<string, string>> | undefined }): boolean =>
  (request.secret === undefined) !== (request.fields === undefined);

/** A bare secret (a token), or the connection kind's fields as Settings collects them (D64). */
export const CreateConnectionRequestSchema = z
  .object({
    kind: z.string().min(1),
    label: z.string().min(1).max(100),
    secret: z.string().min(1).optional(),
    fields: z.record(z.string(), z.string().max(10_000)).optional(),
  })
  .refine(hasOneCredential, { message: "Give either secret or fields." })
  .meta({ id: "CreateConnectionRequest" });

export const ConnectionFieldSchema = z
  .object({
    name: z.string(),
    label: z.string(),
    help: z.string(),
    isSecret: z.boolean(),
    isOptional: z.boolean(),
    input: z.enum(["text", "number", "lines"]),
    placeholder: z.string(),
  })
  .meta({ id: "ConnectionField" });

export const SourceStatusSchema = z
  .object({ sourceId: z.string(), connectionKind: z.string(), lastPolledAt: z.string().nullable(), lastError: z.string().nullable(), lastSignalCount: z.number().int() })
  .meta({ id: "SourceStatus" });

export const ConnectionKindSchema = z
  .object({ kind: z.string(), label: z.string(), help: z.string(), fields: z.array(ConnectionFieldSchema), sources: z.array(SourceStatusSchema) })
  .meta({ id: "ConnectionKind" });

export const ConnectionTestResultSchema = z.object({ isWorking: z.boolean(), message: z.string() }).meta({ id: "ConnectionTestResult" });

export const SourceParamsSchema = z.object({ sourceId: z.string().min(1).max(100) });

export const ConnectionParamsSchema = z.object({ connectionId: ConnectionIdSchema });

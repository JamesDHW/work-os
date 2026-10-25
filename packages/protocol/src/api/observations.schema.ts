import { z } from "zod";

import { ObservationIdSchema, RunIdSchema, StandardIdSchema } from "../common/identifiers.schema.ts";
import { OpaqueJsonObjectSchema } from "../common/json.schema.ts";

export const ObservationSchema = z
  .object({
    id: ObservationIdSchema,
    kind: z.string(),
    standardId: StandardIdSchema.nullable(),
    runId: RunIdSchema.nullable(),
    detail: OpaqueJsonObjectSchema,
    source: OpaqueJsonObjectSchema,
    quote: z.string().nullable(),
    createdAt: z.string(),
  })
  .meta({ id: "Observation" });

export const ObservationListQuerySchema = z.object({ standardId: StandardIdSchema.optional(), runId: RunIdSchema.optional(), limit: z.coerce.number().int().min(1).max(500).default(100) });

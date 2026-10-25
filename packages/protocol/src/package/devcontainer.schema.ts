import { z } from "zod";

import { JsonValueSchema } from "../common/json.schema.ts";

const WorkOsCustomizationsSchema = z.object({
  egress: z.array(z.string().min(1)).default([]),
  /** Replaces the default secret file names (D67). */
  secretFiles: z.array(z.string().min(1)).optional(),
  inspectTls: z.boolean().default(false),
});

export const DevcontainerSchema = z
  .object({
    customizations: z
      .object({
        workos: WorkOsCustomizationsSchema.optional(),
      })
      .catchall(JsonValueSchema)
      .optional(),
  })
  .catchall(JsonValueSchema);

export type Devcontainer = z.infer<typeof DevcontainerSchema>;

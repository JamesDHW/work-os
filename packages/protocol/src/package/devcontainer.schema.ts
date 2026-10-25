import { z } from "zod";

import { JsonValueSchema } from "../common/json.schema.ts";

const WorkOsCustomizationsSchema = z.object({
  egress: z.array(z.string().min(1)).default([]),
  /** Replaces the default secret file names (D67). */
  secretFiles: z.array(z.string().min(1)).optional(),
  inspectTls: z.boolean().default(false),
  /** Host groups for this environment (D77); a workspace's `network.groups` in workos.yaml serve every environment. */
  groups: z.record(z.string().regex(/^[a-z0-9][a-z0-9-]*$/u), z.array(z.string().min(1))).default({}),
  /** Network policy tests (D77): a host that must be allowed or blocked. */
  tests: z.array(z.object({ host: z.string().min(1), expect: z.enum(["allow", "block"]) })).default([]),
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

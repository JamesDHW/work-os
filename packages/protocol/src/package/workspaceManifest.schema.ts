import { z } from "zod";

export const WorkspaceManifestSchema = z.object({
  name: z.string().min(1),
  extends: z.array(z.string().min(1)).default([]),
  models: z.record(z.string(), z.string()).default({}),
  defaultEnvironment: z.string().optional(),
  /** D58: STANDARD.md criteria stay within this many lines; the editor and improve-standard hold to it. */
  standards: z.object({ criteriaLineBudget: z.number().int().min(5).max(200).default(25) }).default({ criteriaLineBudget: 25 }),
});

export type WorkspaceManifest = z.infer<typeof WorkspaceManifestSchema>;

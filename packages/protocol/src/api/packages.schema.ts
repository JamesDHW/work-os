import { z } from "zod";

export const PackageSummarySchema = z
  .object({
    name: z.string(),
    origin: z.enum(["bundled", "installed", "workspace"]),
    directory: z.string(),
    manifest: z.string(),
    hasCode: z.boolean(),
    version: z.string(),
    isLinked: z.boolean(),
    entryCounts: z.object({ standards: z.number().int(), agents: z.number().int(), skills: z.number().int(), environments: z.number().int() }),
    problems: z.array(z.string()),
  })
  .meta({ id: "PackageSummary" });

export const AddPackageRequestSchema = z
  .discriminatedUnion("kind", [z.object({ kind: z.literal("path"), path: z.string().min(1) }), z.object({ kind: z.literal("git"), url: z.string().min(1) })])
  .meta({ id: "AddPackageRequest" });

export const PackageNameParamsSchema = z.object({ packageName: z.string().regex(/^[a-z0-9][a-z0-9-]*$/u) });

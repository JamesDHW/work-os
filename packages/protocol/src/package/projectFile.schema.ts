import { z } from "zod";

import { SAFE_ID_PATTERN } from "./projectFile.constants.ts";

/** One `standards:` entry of PROJECT.md (D73): the standard's id and the project's own parameters for it. */
export const StandardBindingFrontmatterSchema = z
  .object({
    id: z.string().regex(SAFE_ID_PATTERN, "A standard id is lowercase letters, digits and hyphens."),
    checks: z.array(z.string().min(1)).optional(),
    egress: z.array(z.string().min(1)).default([]),
    environment: z.string().regex(SAFE_ID_PATTERN).optional(),
    criteria: z.string().optional(),
  })
  .strict();

/** The frontmatter of `projects/<id>/PROJECT.md` (D74); the body is the project's summary. */
export const ProjectFileFrontmatterSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    machine: z.string().min(1),
    folder: z.string().min(1),
    environment: z.string().regex(SAFE_ID_PATTERN).default("default"),
    /** The connection each kind uses; a kind not listed uses the workspace's first. */
    connections: z.record(z.string(), z.string()).default({}),
    /** What outside resources the project maps to, such as `github.repository: owner/name` and `slack.channel`. */
    routing: z.record(z.string(), z.string()).default({}),
    standards: z.array(StandardBindingFrontmatterSchema).default([]),
    /** Provenance of the summary in the body (D57). */
    sources: z.array(z.object({ kind: z.string(), id: z.string().default(""), quote: z.string().default("") })).default([]),
    saved: z.string().optional(),
  })
  .strict();

export type ProjectFileFrontmatter = z.infer<typeof ProjectFileFrontmatterSchema>;

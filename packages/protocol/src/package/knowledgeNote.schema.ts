import { z } from "zod";

/** Frontmatter of memory notes, project summaries and project notes (D57). Notes without frontmatter have no sources. */
export const KnowledgeNoteFrontmatterSchema = z.object({
  sources: z.array(z.object({ kind: z.string(), id: z.string().default(""), quote: z.string().default("") })).default([]),
  saved: z.string().optional(),
});

import { SIGNAL_FILTER_FIELDS, SIGNAL_FILTER_OPERATORS } from "@work-os/domain/triggers/signalFilters.constants";
import { z } from "zod";

import { KnowledgeNoteFrontmatterSchema } from "./knowledgeNote.schema.ts";

/** A routing rule note in `memory/routing/` (D66): the usual note frontmatter plus the `route:` it applies. */
export const RoutingRuleFrontmatterSchema = KnowledgeNoteFrontmatterSchema.extend({
  route: z.object({
    source: z.string().min(1),
    field: z.enum(SIGNAL_FILTER_FIELDS),
    operator: z.enum(SIGNAL_FILTER_OPERATORS).default("equals"),
    value: z.string().min(1),
    project: z.string().min(1),
  }),
});

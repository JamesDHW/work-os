import { EFFORT_LEVELS } from "@work-os/domain/conversations/effort.constants";
import { z } from "zod";

import { ThinkingLevelSchema } from "../package/agentFrontmatter.schema.ts";

/** The display entry a composer change leaves in a conversation (D78): what the person chose and the thinking level before and after. */
export const SettingsEntrySchema = z.object({
  chosen: z.object({ model: z.string().nullable(), effort: z.enum(EFFORT_LEVELS).nullable() }),
  fromThinkingLevel: ThinkingLevelSchema.nullable(),
  toThinkingLevel: ThinkingLevelSchema,
});

export type SettingsEntry = z.infer<typeof SettingsEntrySchema>;

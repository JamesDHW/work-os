import { EFFORT_LEVELS } from "@work-os/domain/conversations/effort.constants";
import { z } from "zod";

import { ThinkingLevelSchema } from "../package/agentFrontmatter.schema.ts";

const EffortSchema = z.enum(EFFORT_LEVELS);

/** D78: the composer's model and effort for one conversation, and the agent's own that "the agent's own" stands for. */
export const ConversationSettingsSchema = z
  .object({
    model: z.string().nullable().describe("`<provider>/<model>`; null keeps the agent's own."),
    effort: EffortSchema.nullable(),
    defaultModel: z.string().nullable(),
    defaultThinkingLevel: ThinkingLevelSchema.nullable(),
  })
  .meta({ id: "ConversationSettings" });

export const ChangeConversationSettingsRequestSchema = z
  .object({ model: z.string().min(3).max(300).nullable(), effort: EffortSchema.nullable() })
  .meta({ id: "ChangeConversationSettingsRequest" });

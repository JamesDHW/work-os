import { z } from "zod";

import { ConversationSettingsSchema } from "./conversations.schema.ts";
import { TranscriptEntrySchema } from "./runs.schema.ts";

export const HomeConversationSchema = z
  .object({
    conversationId: z.string().nullable(),
    transcript: z.array(TranscriptEntrySchema),
    streamingText: z.string().nullable(),
    settings: ConversationSettingsSchema,
  })
  .meta({ id: "HomeConversation" });

/** `projectId`: the project the person has scoped the app to (D75); its PROJECT.md and notes go with the message. */
export const SendHomeMessageRequestSchema = z.object({ text: z.string().min(1).max(20_000), projectId: z.string().optional() }).meta({ id: "SendHomeMessageRequest" });

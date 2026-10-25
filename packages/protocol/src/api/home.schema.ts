import { z } from "zod";

import { TranscriptEntrySchema } from "./runs.schema.ts";

export const HomeConversationSchema = z
  .object({
    conversationId: z.string().nullable(),
    transcript: z.array(TranscriptEntrySchema),
    streamingText: z.string().nullable(),
  })
  .meta({ id: "HomeConversation" });

export const SendHomeMessageRequestSchema = z.object({ text: z.string().min(1).max(20_000) }).meta({ id: "SendHomeMessageRequest" });

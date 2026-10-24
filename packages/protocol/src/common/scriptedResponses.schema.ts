import { z } from "zod";

import { JsonObjectSchema } from "./json.schema.ts";

const ScriptedResponseSchema = z.object({
  text: z.string().default(""),
  toolCalls: z.array(z.object({ name: z.string().min(1), arguments: JsonObjectSchema })).default([]),
});

export const ScriptedResponsesSchema = z.array(ScriptedResponseSchema);

const ScriptedTurnSchema = z.object({
  match: z.string().min(1),
  responses: z.array(ScriptedResponseSchema),
});

export const ScriptedConversationsSchema = z.object({
  tokensPerSecond: z.number().positive().optional(),
  scripts: z.array(ScriptedTurnSchema),
});

export const ScriptedModelSchema = z.union([ScriptedResponsesSchema, ScriptedConversationsSchema]);

export type ScriptedModelDefinition = z.output<typeof ScriptedModelSchema>;

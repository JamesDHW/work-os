import type { ThinkingLevel } from "@work-os/domain/agents/AgentPreset";
import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const modelUsage = sqliteTable(
  "model_usage",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    runId: text("run_id"),
    conversationId: text("conversation_id").notNull(),
    provider: text("provider").notNull(),
    model: text("model").notNull(),
    // D78: null for calls recorded before 2026-10-25.
    thinkingLevel: text("thinking_level").$type<ThinkingLevel>(),
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    cacheReadTokens: integer("cache_read_tokens").notNull(),
    cacheWriteTokens: integer("cache_write_tokens").notNull(),
    cost: real("cost").notNull(),
    calledAt: text("called_at").notNull(),
  },
  (table) => [index("model_usage_run").on(table.runId), index("model_usage_workspace_called").on(table.workspaceId, table.calledAt)],
);

import type { JsonObject } from "@work-os/domain/json/Json";
import { index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const signals = sqliteTable(
  "signals",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    source: text("source").notNull(),
    kind: text("kind").notNull(),
    externalId: text("external_id").notNull(),
    title: text("title").notNull(),
    url: text("url"),
    projectId: text("project_id"),
    payload: text("payload", { mode: "json" }).$type<JsonObject>().notNull(),
    occurredAt: text("occurred_at").notNull(),
    seenAt: text("seen_at").notNull(),
  },
  (table) => [
    uniqueIndex("signals_source_external").on(table.workspaceId, table.source, table.externalId),
    index("signals_workspace_seen").on(table.workspaceId, table.seenAt),
  ],
);

import type { Autonomy } from "@work-os/domain/standards/Autonomy";
import type { EventTriggerWhen, TriggerKind, TriggerWhen } from "@work-os/domain/triggers/Trigger";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Event triggers saved before filters existed have none in their JSON. */
export type StoredTriggerWhen = Exclude<TriggerWhen, EventTriggerWhen> | (Omit<EventTriggerWhen, "filters"> & { readonly filters?: EventTriggerWhen["filters"] });

export const triggers = sqliteTable(
  "triggers",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    name: text("name").notNull(),
    kind: text("kind").$type<TriggerKind>().notNull(),
    standardId: text("standard_id").notNull(),
    projectId: text("project_id").notNull(),
    autonomy: text("autonomy").$type<Autonomy>().notNull(),
    promptTemplate: text("prompt_template").notNull(),
    when: text("when", { mode: "json" }).$type<StoredTriggerWhen>().notNull(),
    isEnabled: integer("is_enabled", { mode: "boolean" }).notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
    lastFiredAt: text("last_fired_at"),
  },
  (table) => [index("triggers_workspace").on(table.workspaceId)],
);

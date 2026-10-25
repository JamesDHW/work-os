import type { TriggerFiringOutcome } from "@work-os/domain/triggers/TriggerFiring";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const triggerFirings = sqliteTable(
  "trigger_firings",
  {
    id: text("id").primaryKey(),
    triggerId: text("trigger_id").notNull(),
    signalId: text("signal_id"),
    runId: text("run_id"),
    inboxItemId: text("inbox_item_id"),
    outcome: text("outcome").$type<TriggerFiringOutcome>().notNull(),
    message: text("message"),
    firedAt: text("fired_at").notNull(),
  },
  (table) => [index("trigger_firings_trigger").on(table.triggerId, table.firedAt)],
);

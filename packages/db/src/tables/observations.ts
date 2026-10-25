import type { JsonObject } from "@work-os/domain/json/Json";
import type { ObservationKind, ObservationSource } from "@work-os/domain/observations/Observation";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const observations = sqliteTable(
  "observations",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    runId: text("run_id"),
    standardId: text("standard_id"),
    kind: text("kind").$type<ObservationKind>().notNull(),
    detail: text("detail", { mode: "json" }).$type<JsonObject>().notNull(),
    source: text("source", { mode: "json" }).$type<ObservationSource>().notNull().default({ kind: "unknown" }),
    quote: text("quote"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("observations_run_kind").on(table.runId, table.kind), index("observations_standard").on(table.workspaceId, table.standardId)],
);

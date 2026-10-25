import type { UsageStore } from "@work-os/core/usage/UsageStore";
import { toRunId, toStandardId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelCall } from "@work-os/domain/models/ModelCall";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { and, asc, count, countDistinct, eq, gte, isNotNull, sum } from "drizzle-orm";

import { modelUsage } from "../tables/modelUsage.ts";
import { runs } from "../tables/runs.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

type UsageRow = typeof modelUsage.$inferSelect;

const totals = {
  calls: count(),
  inputTokens: sum(modelUsage.inputTokens),
  outputTokens: sum(modelUsage.outputTokens),
  cacheReadTokens: sum(modelUsage.cacheReadTokens),
  cacheWriteTokens: sum(modelUsage.cacheWriteTokens),
  cost: sum(modelUsage.cost),
};

type TotalsRow = { readonly calls: number; readonly inputTokens: string | null; readonly outputTokens: string | null; readonly cacheReadTokens: string | null; readonly cacheWriteTokens: string | null; readonly cost: string | null };

// SQLite returns sums as text through the proxy driver; a group with no rows sums to null.
const toTotals = (row: TotalsRow) => ({
  calls: row.calls,
  inputTokens: Number(row.inputTokens ?? 0),
  outputTokens: Number(row.outputTokens ?? 0),
  cacheReadTokens: Number(row.cacheReadTokens ?? 0),
  cacheWriteTokens: Number(row.cacheWriteTokens ?? 0),
  cost: Number(row.cost ?? 0),
});

export const createUsageStore = (database: WorkOsDatabase): UsageStore => ({
  recordModelCalls: async (calls) => {
    const inserted = await tryCatchAsync(() => database.insert(modelUsage).values([...calls]).onConflictDoNothing());
    return inserted instanceof WorkOsError ? inserted : undefined;
  },
  listRunCalls: async (runId) => {
    const rows = await tryCatchAsync(() => database.select().from(modelUsage).where(eq(modelUsage.runId, runId)).orderBy(asc(modelUsage.calledAt)));
    return rows instanceof WorkOsError ? rows : rows.map(toModelCall);
  },
  totalsByRun: async (workspaceId) => {
    const rows = await tryCatchAsync(() =>
      database
        .select({ runId: modelUsage.runId, ...totals })
        .from(modelUsage)
        .where(and(eq(modelUsage.workspaceId, workspaceId), isNotNull(modelUsage.runId)))
        .groupBy(modelUsage.runId),
    );
    if (rows instanceof WorkOsError) return rows;
    return rows.flatMap((row) => (row.runId === null ? [] : [{ runId: toRunId(row.runId), ...toTotals(row) }]));
  },
  totalsByProvider: async (workspaceId, since) => {
    const rows = await tryCatchAsync(() =>
      database
        .select({ provider: modelUsage.provider, ...totals })
        .from(modelUsage)
        .where(and(eq(modelUsage.workspaceId, workspaceId), gte(modelUsage.calledAt, since)))
        .groupBy(modelUsage.provider),
    );
    return rows instanceof WorkOsError ? rows : rows.map((row) => ({ provider: row.provider, ...toTotals(row) }));
  },
  totalsByStandard: async (workspaceId) => {
    const rows = await tryCatchAsync(() =>
      database
        .select({ standardId: runs.standardId, runCount: countDistinct(modelUsage.runId), ...totals })
        .from(modelUsage)
        .innerJoin(runs, eq(runs.id, modelUsage.runId))
        .where(eq(modelUsage.workspaceId, workspaceId))
        .groupBy(runs.standardId),
    );
    return rows instanceof WorkOsError ? rows : rows.map((row) => ({ standardId: toStandardId(row.standardId), runCount: row.runCount, ...toTotals(row) }));
  },
});

const toModelCall = (row: UsageRow): ModelCall => ({
  ...row,
  workspaceId: toWorkspaceId(row.workspaceId),
  runId: row.runId === null ? null : toRunId(row.runId),
});

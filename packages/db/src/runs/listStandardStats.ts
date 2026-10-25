import type { StandardRunStats } from "@work-os/core/runs/RunStore";
import { toStandardId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { count, eq, max, sql } from "drizzle-orm";

import { runs } from "../tables/runs.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

export const listStandardStats = async (database: WorkOsDatabase, workspaceId: WorkspaceId): Promise<readonly StandardRunStats[] | WorkOsError> => {
  const accepted = sql<number>`sum(case when json_extract(${runs.state}, '$.outcome') = 'accepted' then 1 else 0 end)`;
  const rows = await tryCatchAsync(() =>
    database
      .select({ standardId: runs.standardId, runCount: count(), acceptedCount: accepted, lastRunAt: max(runs.createdAt) })
      .from(runs)
      .where(eq(runs.workspaceId, workspaceId))
      .groupBy(runs.standardId),
  );
  if (rows instanceof WorkOsError) return rows;

  return rows.map((row) => ({ standardId: toStandardId(row.standardId), runCount: row.runCount, acceptedCount: Number(row.acceptedCount), lastRunAt: row.lastRunAt ?? "" }));
};

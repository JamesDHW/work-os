import type { ObservationStore } from "@work-os/core/observations/ObservationStore";
import { toObservationId, toRunId, toStandardId, toWorkspaceId, type RunId } from "@work-os/domain/identifiers/Identifiers";
import type { Observation, ObservationKind } from "@work-os/domain/observations/Observation";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { and, count, desc, eq, gte } from "drizzle-orm";

import { observations } from "../tables/observations.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

export const createObservationStore = (database: WorkOsDatabase): ObservationStore => {
  const recordObservation = async (observation: Observation): Promise<Observation | WorkOsError> => {
    const inserted = await tryCatchAsync(() => database.insert(observations).values(observation));
    if (inserted instanceof WorkOsError) return inserted;

    return observation;
  };

  const countObservations = async (runId: RunId, kind: ObservationKind): Promise<number | WorkOsError> => {
    const condition = and(eq(observations.runId, runId), eq(observations.kind, kind));
    const rows = await tryCatchAsync(() => database.select({ total: count() }).from(observations).where(condition));
    if (rows instanceof WorkOsError) return rows;

    return rows[0]?.total ?? 0;
  };

  const listObservations: ObservationStore["listObservations"] = async (workspaceId, filter) => {
    const conditions = [
      eq(observations.workspaceId, workspaceId),
      ...(filter.standardId === undefined ? [] : [eq(observations.standardId, filter.standardId)]),
      ...(filter.since === undefined ? [] : [gte(observations.createdAt, filter.since)]),
      ...(filter.runId === undefined ? [] : [eq(observations.runId, filter.runId)]),
    ];
    const rows = await tryCatchAsync(() => database.select().from(observations).where(and(...conditions)).orderBy(desc(observations.createdAt)).limit(filter.limit));
    if (rows instanceof WorkOsError) return rows;

    return rows.map(toObservation);
  };

  return { recordObservation, countObservations, listObservations };
};

const toObservation = (row: typeof observations.$inferSelect): Observation => ({
  ...row,
  id: toObservationId(row.id),
  workspaceId: toWorkspaceId(row.workspaceId),
  runId: row.runId === null ? null : toRunId(row.runId),
  standardId: row.standardId === null ? null : toStandardId(row.standardId),
});

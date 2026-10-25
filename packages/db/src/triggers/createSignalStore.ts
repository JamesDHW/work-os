import type { SignalStore } from "@work-os/core/triggers/SignalStore";
import { toProjectId, toSignalId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Signal } from "@work-os/domain/triggers/Signal";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { and, desc, eq } from "drizzle-orm";

import { signals } from "../tables/signals.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

type SignalRow = typeof signals.$inferSelect;

export const createSignalStore = (database: WorkOsDatabase): SignalStore => ({
  saveSignal: async (signal) => {
    const inserted = await tryCatchAsync(() => database.insert(signals).values(signal).onConflictDoNothing().returning({ id: signals.id }));
    if (inserted instanceof WorkOsError) return inserted;
    if (inserted.length > 0) return { signal, isNew: true };

    const condition = and(eq(signals.workspaceId, signal.workspaceId), eq(signals.source, signal.source), eq(signals.externalId, signal.externalId));
    const rows = await tryCatchAsync(() => database.select().from(signals).where(condition));
    if (rows instanceof WorkOsError) return rows;

    const row = rows[0];
    return row === undefined ? { signal, isNew: true } : { signal: toSignal(row), isNew: false };
  },
  findSignal: async (workspaceId, signalId) => {
    const rows = await tryCatchAsync(() => database.select().from(signals).where(and(eq(signals.workspaceId, workspaceId), eq(signals.id, signalId))));
    if (rows instanceof WorkOsError) return rows;

    const row = rows[0];
    if (row === undefined) return new NotFoundError(`Signal ${signalId} does not exist.`);
    return toSignal(row);
  },
  listSignals: async (workspaceId, filter) => {
    const condition = filter.source === undefined ? eq(signals.workspaceId, workspaceId) : and(eq(signals.workspaceId, workspaceId), eq(signals.source, filter.source));
    const rows = await tryCatchAsync(() => database.select().from(signals).where(condition).orderBy(desc(signals.seenAt)).limit(filter.limit));
    return rows instanceof WorkOsError ? rows : rows.map(toSignal);
  },
});

const toSignal = (row: SignalRow): Signal => ({
  ...row,
  id: toSignalId(row.id),
  workspaceId: toWorkspaceId(row.workspaceId),
  projectId: row.projectId === null ? null : toProjectId(row.projectId),
});

import type { TriggerStore } from "@work-os/core/triggers/TriggerStore";
import { toInboxItemId, toProjectId, toRunId, toSignalId, toStandardId, toTriggerId, toUserId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Trigger, TriggerWhen } from "@work-os/domain/triggers/Trigger";
import type { TriggerFiring } from "@work-os/domain/triggers/TriggerFiring";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";

import { triggerFirings } from "../tables/triggerFirings.ts";
import { triggers, type StoredTriggerWhen } from "../tables/triggers.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

type TriggerRow = typeof triggers.$inferSelect;
type FiringRow = typeof triggerFirings.$inferSelect;

export const createTriggerStore = (database: WorkOsDatabase): TriggerStore => {
  const findTrigger: TriggerStore["findTrigger"] = async (workspaceId, triggerId) => {
    const rows = await tryCatchAsync(() => database.select().from(triggers).where(and(eq(triggers.workspaceId, workspaceId), eq(triggers.id, triggerId))));
    if (rows instanceof WorkOsError) return rows;

    const row = rows[0];
    if (row === undefined) return new NotFoundError(`Trigger ${triggerId} does not exist.`);
    return toTrigger(row);
  };

  return {
    createTrigger: async (trigger) => {
      const inserted = await tryCatchAsync(() => database.insert(triggers).values({ ...trigger, kind: trigger.when.kind }));
      return inserted instanceof WorkOsError ? inserted : trigger;
    },
    findTrigger,
    listTriggers: async (workspaceId) => {
      const rows = await tryCatchAsync(() => database.select().from(triggers).where(eq(triggers.workspaceId, workspaceId)).orderBy(asc(triggers.name)));
      return rows instanceof WorkOsError ? rows : rows.map(toTrigger);
    },
    listEnabledTriggers: async () => {
      const rows = await tryCatchAsync(() => database.select().from(triggers).where(eq(triggers.isEnabled, true)));
      return rows instanceof WorkOsError ? rows : rows.map(toTrigger);
    },
    updateTrigger: async (workspaceId, triggerId, change) => {
      const values = change.when === undefined ? change : { ...change, kind: change.when.kind };
      const updated = await tryCatchAsync(() => database.update(triggers).set(values).where(and(eq(triggers.workspaceId, workspaceId), eq(triggers.id, triggerId))));
      if (updated instanceof WorkOsError) return updated;

      return findTrigger(workspaceId, triggerId);
    },
    deleteTrigger: async (workspaceId, triggerId) => {
      const existing = await findTrigger(workspaceId, triggerId);
      if (existing instanceof WorkOsError) return existing;

      const deleted = await tryCatchAsync(() => database.delete(triggers).where(eq(triggers.id, triggerId)));
      return deleted instanceof WorkOsError ? deleted : undefined;
    },
    recordFiring: async (firing) => {
      const inserted = await tryCatchAsync(() => database.insert(triggerFirings).values(firing));
      return inserted instanceof WorkOsError ? inserted : firing;
    },
    listFirings: async (triggerId, limit) => {
      const rows = await tryCatchAsync(() =>
        database.select().from(triggerFirings).where(eq(triggerFirings.triggerId, triggerId)).orderBy(desc(triggerFirings.firedAt)).limit(limit),
      );
      return rows instanceof WorkOsError ? rows : rows.map(toFiring);
    },
    listTriggerStats: async (workspaceId) => {
      const workspaceTriggers = database.select({ id: triggers.id }).from(triggers).where(eq(triggers.workspaceId, workspaceId));
      const rows = await tryCatchAsync(() =>
        database
          .select({ triggerId: triggerFirings.triggerId, firingCount: count() })
          .from(triggerFirings)
          .where(inArray(triggerFirings.triggerId, workspaceTriggers))
          .groupBy(triggerFirings.triggerId),
      );
      return rows instanceof WorkOsError ? rows : rows.map((row) => ({ triggerId: toTriggerId(row.triggerId), firingCount: row.firingCount }));
    },
  };
};

const toTrigger = (row: TriggerRow): Trigger => ({
  id: toTriggerId(row.id),
  workspaceId: toWorkspaceId(row.workspaceId),
  name: row.name,
  standardId: toStandardId(row.standardId),
  projectId: toProjectId(row.projectId),
  autonomy: row.autonomy,
  promptTemplate: row.promptTemplate,
  when: withFilters(row.when),
  isEnabled: row.isEnabled,
  createdBy: toUserId(row.createdBy),
  createdAt: row.createdAt,
  lastFiredAt: row.lastFiredAt,
});

/** Event triggers saved before filters existed (D61) have none. */
const withFilters = (when: StoredTriggerWhen): TriggerWhen => {
  if (when.kind === "schedule") return when;

  return { ...when, filters: when.filters ?? [] };
};

const toFiring = (row: FiringRow): TriggerFiring => ({
  ...row,
  triggerId: toTriggerId(row.triggerId),
  signalId: row.signalId === null ? null : toSignalId(row.signalId),
  runId: row.runId === null ? null : toRunId(row.runId),
  inboxItemId: row.inboxItemId === null ? null : toInboxItemId(row.inboxItemId),
});

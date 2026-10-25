import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { describeCron } from "@work-os/domain/triggers/describeCron";
import type { Trigger } from "@work-os/domain/triggers/Trigger";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { computeNextFireTimes } from "./computeNextFireTimes.ts";
import type { TriggerStats, TriggerStore } from "./TriggerStore.ts";

export type TriggerView = {
  readonly trigger: Trigger;
  readonly description: string;
  /** For an enabled schedule; null otherwise. */
  readonly nextFireAt: string | null;
  readonly firingCount: number;
};

type ListTriggerViewsDependencies = {
  readonly triggerStore: Pick<TriggerStore, "listTriggers" | "listTriggerStats">;
};

export type ListTriggerViews = (workspaceId: WorkspaceId) => Promise<readonly TriggerView[] | WorkOsError>;

export const createListTriggerViews = (dependencies: ListTriggerViewsDependencies): ListTriggerViews => {
  return async (workspaceId) => {
    const [triggers, stats] = await Promise.all([dependencies.triggerStore.listTriggers(workspaceId), dependencies.triggerStore.listTriggerStats(workspaceId)]);
    if (triggers instanceof WorkOsError) return triggers;
    if (stats instanceof WorkOsError) return stats;

    return triggers.map((trigger) => toTriggerView(trigger, stats));
  };
};

export const toTriggerView = (trigger: Trigger, stats: readonly TriggerStats[]): TriggerView => ({
  trigger,
  description: describeWhen(trigger),
  nextFireAt: nextFireAtOf(trigger),
  firingCount: stats.find((entry) => entry.triggerId === trigger.id)?.firingCount ?? 0,
});

const describeWhen = (trigger: Trigger): string => {
  const { when } = trigger;
  if (when.kind === "schedule") return describeCron(when.cron);

  const kinds = when.signalKinds.length === 0 ? "anything" : when.signalKinds.join(", ");
  return `On ${kinds} from ${when.source}`;
};

const nextFireAtOf = (trigger: Trigger): string | null => {
  const { when } = trigger;
  if (when.kind !== "schedule") return null;
  if (!trigger.isEnabled) return null;

  const times = computeNextFireTimes(when.cron, trigger.lastFiredAt ?? trigger.createdAt, 1);
  return times instanceof WorkOsError ? null : (times[0] ?? null);
};

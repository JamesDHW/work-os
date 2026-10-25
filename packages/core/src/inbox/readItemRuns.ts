import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { Run } from "@work-os/domain/runs/Run";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunStore } from "../runs/RunStore.ts";

/** The run of each item that has one; a run that no longer exists is left out. */
export type ReadItemRuns = (inboxItems: readonly InboxItem[]) => Promise<ReadonlyMap<RunId, Run> | WorkOsError>;

export const createReadItemRuns = (runStore: Pick<RunStore, "findRun">): ReadItemRuns => {
  return async (inboxItems) => {
    const runIds = [...new Set(inboxItems.flatMap(runIdOf))];
    const found = await Promise.all(runIds.map(async (runId) => runStore.findRun(runId)));
    const failure = found.find((run): run is WorkOsError => run instanceof WorkOsError && !(run instanceof NotFoundError));
    if (failure !== undefined) return failure;

    return new Map(found.flatMap((run) => (run instanceof WorkOsError ? [] : [[run.id, run] as const])));
  };
};

const runIdOf = (inboxItem: InboxItem): readonly RunId[] => (inboxItem.runId === null ? [] : [inboxItem.runId]);

import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { RunState } from "@work-os/domain/runs/RunState";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunStore } from "../runs/RunStore.ts";

/** The state of each open item's run; a run that no longer exists is left out. */
export type ReadRunStates = (inboxItems: readonly InboxItem[]) => Promise<ReadonlyMap<RunId, RunState> | WorkOsError>;

export const createReadRunStates = (runStore: Pick<RunStore, "findRun">): ReadRunStates => {
  return async (inboxItems) => {
    const runIds = [...new Set(inboxItems.flatMap(openItemRunIds))];
    const found = await Promise.all(runIds.map(async (runId) => runStore.findRun(runId)));
    const failure = found.find((run): run is WorkOsError => run instanceof WorkOsError && !(run instanceof NotFoundError));
    if (failure !== undefined) return failure;

    return new Map(found.flatMap((run) => (run instanceof WorkOsError ? [] : [[run.id, run.state] as const])));
  };
};

const openItemRunIds = (inboxItem: InboxItem): readonly RunId[] => {
  if (inboxItem.state.status !== "open") return [];

  return inboxItem.runId === null ? [] : [inboxItem.runId];
};

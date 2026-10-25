import { isRunActive } from "../runs/isRunActive.ts";
import type { RunState } from "../runs/RunState.ts";
import type { InboxItem } from "./InboxItem.ts";

/**
 * An open item can be dismissed once nothing waits on it: its run has finished or no longer exists.
 * Items without a run (the Home agent's proposals) are live while the conversation waits, so they are answered instead.
 * `runState` is undefined when the run was not found.
 */
export const canDismissInboxItem = (inboxItem: InboxItem, runState: RunState | undefined): boolean => {
  const isOpenRunItem = inboxItem.state.status === "open" && inboxItem.runId !== null;
  if (!isOpenRunItem) return false;

  return runState === undefined || !isRunActive(runState);
};

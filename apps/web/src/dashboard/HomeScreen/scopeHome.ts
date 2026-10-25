import type { InboxItem, RunSummary, Signal } from "#web/api/apiTypes.ts";
import { isActiveRun } from "#web/runs/isActiveRun.ts";

export type HomeLists = {
  readonly inboxItems: readonly InboxItem[];
  readonly runs: readonly RunSummary[];
  readonly signals: readonly Signal[];
};

/**
 * Home's lists for the project scope (D75): open items, active runs and signals of that project. Items without a run
 * (the Home agent's own proposals) stay, since they come from the conversation on this page.
 */
export const scopeHome = (lists: HomeLists, scopeProjectId: string | null): HomeLists => {
  const isInScope = (projectId: string | null): boolean => scopeProjectId === null || projectId === scopeProjectId;
  const isItemInScope = (inboxItem: InboxItem): boolean => inboxItem.runId === null || isInScope(inboxItem.projectId);

  return {
    inboxItems: lists.inboxItems.filter((inboxItem) => inboxItem.status === "open" && isItemInScope(inboxItem)),
    runs: lists.runs.filter((run) => isActiveRun(run) && isInScope(run.projectId)),
    signals: lists.signals.filter((signal) => isInScope(signal.projectId)),
  };
};

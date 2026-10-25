import type { InboxItem, RunDetail } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import type { LoadResult } from "#web/api/LoadResult.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";

export type InboxView = {
  readonly inboxItems: readonly InboxItem[];
  /** The item shown on the right: the one in the URL, or the first open one. */
  readonly selectedItem: InboxItem | null;
  /** The run behind a selected review, for its changed files and diff. */
  readonly reviewedRun: RunDetail | null;
};

export const loadInboxView = async (workspaceId: string, itemId: string | undefined): Promise<LoadResult<InboxView>> => {
  const listed = await apiClient.GET("/api/w/{workspaceId}/inbox", { params: { path: { workspaceId } } });
  if (listed.data === undefined) return toFailure(listed);

  const inboxItems = listed.data;
  const selectedItem = inboxItems.find((inboxItem) => inboxItem.id === itemId) ?? inboxItems.find((inboxItem) => inboxItem.status === "open") ?? null;
  const reviewedRun = await loadReviewedRun(workspaceId, selectedItem);
  return toReady({ inboxItems, selectedItem, reviewedRun });
};

const loadReviewedRun = async (workspaceId: string, selectedItem: InboxItem | null): Promise<RunDetail | null> => {
  const runId = selectedItem?.payload.kind === "review" ? selectedItem.runId : null;
  if (runId === null) return null;

  const detail = await apiClient.GET("/api/w/{workspaceId}/runs/{runId}", { params: { path: { workspaceId, runId } } });
  return detail.data ?? null;
};

import type { StandardStats } from "#web/api/apiTypes.ts";

/** "12 (83 %)": runs so far and the share a reviewer accepted. */
export const describeAcceptance = (stats: StandardStats | undefined): string => {
  const hasRuns = stats !== undefined && stats.runCount > 0;
  if (!hasRuns) return "0";

  return `${stats.runCount} (${Math.round((stats.acceptedCount / stats.runCount) * 100)} %)`;
};

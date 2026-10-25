import type { RunSummary } from "#web/api/apiTypes.ts";
import { formatDuration } from "./formatDuration.ts";
import { isActiveRun } from "./isActiveRun.ts";

/** Elapsed so far for an active run; start to last change for a finished one. */
export const runDuration = (run: RunSummary, nowMilliseconds: number): string =>
  formatDuration(run.createdAt, isActiveRun(run) ? nowMilliseconds : Date.parse(run.updatedAt));

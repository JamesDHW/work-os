import type { RunSummary } from "#web/api/apiTypes.ts";
import { describeRun } from "./describeRun.ts";
import { isActiveRun } from "./isActiveRun.ts";
import type { RunStatusFilter, TriggerFilter } from "./runs.constants.ts";

export type RunFilters = {
  readonly query: string;
  readonly status: RunStatusFilter;
  readonly standardId: string;
  readonly projectId: string;
  readonly trigger: TriggerFilter;
};

/** The runs that pass every filter; empty standard and project ids mean any. */
export const filterRuns = (runs: readonly RunSummary[], filters: RunFilters): readonly RunSummary[] => {
  const query = filters.query.trim().toLowerCase();
  return runs.filter((run) => {
    const matchesQuery = query.length === 0 || `${describeRun(run)} ${run.prompt} ${run.standardId}`.toLowerCase().includes(query);
    const matchesStandard = filters.standardId.length === 0 || run.standardId === filters.standardId;
    const matchesProject = filters.projectId.length === 0 || run.projectId === filters.projectId;
    const matchesTrigger = filters.trigger === "all" || run.trigger.kind === filters.trigger;
    return matchesQuery && matchesStandard && matchesProject && matchesTrigger && matchesStatus(run, filters.status);
  });
};

const matchesStatus = (run: RunSummary, status: RunStatusFilter): boolean => {
  switch (status) {
    case "all":
      return true;
    case "active":
      return isActiveRun(run);
    case "waiting":
      return run.state.status === "waiting" || run.state.status === "reviewing";
    case "finished":
      return !isActiveRun(run);
    case "failed":
      return run.state.status === "failed";
    default:
      return status satisfies never;
  }
};

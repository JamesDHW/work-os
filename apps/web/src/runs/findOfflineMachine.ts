import type { Project, Runner, RunSummary } from "#web/api/apiTypes.ts";
import { isActiveRun } from "./isActiveRun.ts";

/** D79: the machine an active run waits on, when it is offline; null when the run is not stuck on one. */
export const findOfflineMachine = (run: Pick<RunSummary, "projectId" | "state">, projects: readonly Pick<Project, "id" | "location">[], runners: readonly Runner[]): Runner | null => {
  if (!isActiveRun(run)) return null;

  const runnerId = projects.find((project) => project.id === run.projectId)?.location.runnerId;
  const runner = runners.find((candidate) => candidate.id === runnerId);
  if (runner === undefined) return null;
  return runner.isOnline ? null : runner;
};

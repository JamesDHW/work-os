import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { InboxStore } from "../inbox/InboxStore.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import type { RunStore } from "../runs/RunStore.ts";
import type { StartRun } from "../runs/startRun.ts";

/** What work-os's own capabilities (`workos.*`) may do. Bound late: runs can only start once the agent layer is open. */
export type WorkOsOperations = {
  readonly startRun: StartRun;
  readonly runStore: Pick<RunStore, "listRuns">;
  readonly inboxStore: Pick<InboxStore, "listInboxItems">;
  readonly projectStore: Pick<ProjectStore, "listProjects">;
  readonly workspacePackages: Pick<WorkspacePackages, "listStandards">;
};

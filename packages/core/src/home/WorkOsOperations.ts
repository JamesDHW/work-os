import type { ListAgenda } from "../agenda/listAgenda.ts";
import type { SaveStandard } from "../catalogue/saveStandard.ts";
import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ReadStandardInsight } from "../insight/readStandardInsight.ts";
import type { InboxStore } from "../inbox/InboxStore.ts";
import type { ObservationStore } from "../observations/ObservationStore.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import type { UpdateProject } from "../projects/updateProject.ts";
import type { ListUnroutedOrigins } from "../routing/listUnroutedOrigins.ts";
import type { RunStore } from "../runs/RunStore.ts";
import type { StartRun } from "../runs/startRun.ts";
import type { CreateTrigger } from "../triggers/createTrigger.ts";
import type { DeleteTrigger } from "../triggers/deleteTrigger.ts";
import type { RecordWorkOsSignal } from "../triggers/recordWorkOsSignal.ts";
import type { ListTriggerViews } from "../triggers/listTriggerViews.ts";
import type { SignalStore } from "../triggers/SignalStore.ts";
import type { UpdateTrigger } from "../triggers/updateTrigger.ts";
import type { UsageStore } from "../usage/UsageStore.ts";

/** What work-os's own capabilities (`workos.*`) may do. Bound late: runs can only start once the agent layer is open. */
export type WorkOsOperations = {
  readonly startRun: StartRun;
  readonly runStore: Pick<RunStore, "listRuns" | "findRun">;
  readonly inboxStore: Pick<InboxStore, "listInboxItems">;
  readonly projectStore: Pick<ProjectStore, "listProjects">;
  readonly workspacePackages: Pick<WorkspacePackages, "listStandards">;
  readonly usageStore: Pick<UsageStore, "totalsByProvider" | "totalsByStandard">;
  readonly observationStore: Pick<ObservationStore, "listObservations">;
  readonly signalStore: Pick<SignalStore, "listSignals">;
  readonly recordWorkOsSignal: RecordWorkOsSignal;
  readonly saveStandard: SaveStandard;
  readonly updateProject: UpdateProject;
  readonly readStandardInsight: ReadStandardInsight;
  readonly readStandard: WorkspacePackages["readStandard"];
  readonly triggers: {
    readonly listTriggerViews: ListTriggerViews;
    readonly createTrigger: CreateTrigger;
    readonly updateTrigger: UpdateTrigger;
    readonly deleteTrigger: DeleteTrigger;
    readonly listUnroutedOrigins: ListUnroutedOrigins;
    readonly listAgenda: ListAgenda;
  };
};

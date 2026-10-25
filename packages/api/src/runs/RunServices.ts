import type { AddRunCapability } from "@work-os/core/runs/addRunCapability";
import type { ChangeRunSettings } from "@work-os/core/runs/changeRunSettings";
import type { DeleteRun } from "@work-os/core/runs/deleteRun";
import type { GetRunDetail } from "@work-os/core/runs/getRunDetail";
import type { RunStore } from "@work-os/core/runs/RunStore";
import type { SendRunMessage } from "@work-os/core/runs/sendRunMessage";
import type { StartRun } from "@work-os/core/runs/startRun";
import type { StopRun } from "@work-os/core/runs/stopRun";

export type RunServices = {
  readonly runStore: Pick<RunStore, "listRuns" | "listStandardStats">;
  readonly startRun: StartRun;
  readonly getRunDetail: GetRunDetail;
  readonly sendRunMessage: SendRunMessage;
  readonly stopRun: StopRun;
  readonly deleteRun: DeleteRun;
  readonly addRunCapability: AddRunCapability;
  readonly changeRunSettings: ChangeRunSettings;
};

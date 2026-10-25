import type { RunnerId } from "@work-os/domain/identifiers/Identifiers";
import { isRunActive } from "@work-os/domain/runs/isRunActive";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunStore } from "../runs/RunStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { RunnerGateway } from "./RunnerGateway.ts";

type SweepRunnerEnvironmentsDependencies = {
  readonly runStore: Pick<RunStore, "listActiveRuns">;
  readonly runnerGateway: Pick<RunnerGateway, "request">;
  readonly logger: Logger;
};

export type SweepRunnerEnvironments = (runnerId: RunnerId) => Promise<undefined>;

/**
 * D79: a machine removes every run container whose run has ended. Run when the machine connects (a stop sent while it
 * was offline never arrived) and every ten minutes. A run still in review keeps its container for a revision.
 */
export const createSweepRunnerEnvironments = (dependencies: SweepRunnerEnvironmentsDependencies): SweepRunnerEnvironments => {
  return async (runnerId) => {
    const runs = await dependencies.runStore.listActiveRuns();
    if (runs instanceof WorkOsError) {
      dependencies.logger.warn("Could not list active runs to sweep a machine.", { runnerId, message: runs.message });
      return undefined;
    }

    const activeRunIds = runs.filter((run) => run.spec.project.runnerId === runnerId && isRunActive(run.state)).map((run) => run.id);
    const swept = await dependencies.runnerGateway.request(runnerId, { kind: "sweepEnvironments", activeRunIds });
    if (swept instanceof WorkOsError) {
      dependencies.logger.warn("Could not sweep a machine's run containers.", { runnerId, message: swept.message });
      return undefined;
    }
    if (swept.removedRunIds.length > 0) {
      dependencies.logger.info("Removed the containers of ended runs.", { runnerId, runIds: swept.removedRunIds.join(", ") });
    }
    return undefined;
  };
};

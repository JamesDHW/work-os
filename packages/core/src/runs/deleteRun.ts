import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { isRunActive } from "@work-os/domain/runs/isRunActive";
import type { Run } from "@work-os/domain/runs/Run";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { CloseRunItems } from "../inbox/closeRunItems.ts";
import type { AgentRuntime } from "./AgentRuntime.ts";
import { findWorkspaceRun } from "./findWorkspaceRun.ts";
import type { RunStore } from "./RunStore.ts";
import { stopConversationIfStarted } from "./stopConversationIfStarted.ts";
import type { StopRunEnvironment } from "./stopRunEnvironment.ts";

export type DeleteRunInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId;
};

type DeleteRunDependencies = {
  readonly runStore: Pick<RunStore, "findRun" | "deleteRun">;
  readonly agentRuntime: Pick<AgentRuntime, "stopConversation">;
  readonly closeRunItems: CloseRunItems;
  readonly stopRunEnvironment: StopRunEnvironment;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type DeleteRun = (input: DeleteRunInput) => Promise<WorkOsError | undefined>;

/** Removes a run's record. An active run is stopped first; its open items close as "run deleted" (D72). */
export const createDeleteRun = (dependencies: DeleteRunDependencies): DeleteRun => {
  return async (input) => {
    const run = await findWorkspaceRun(dependencies.runStore, input.workspaceId, input.runId);
    if (run instanceof WorkOsError) return run;

    const closed = await dependencies.closeRunItems({ workspaceId: run.workspaceId, runId: run.id, reason: "runDeleted" });
    if (closed instanceof WorkOsError) return closed;

    const ended = await endIfActive(dependencies, run);
    if (ended instanceof WorkOsError) return ended;

    const deleted = await dependencies.runStore.deleteRun(run.id);
    if (deleted instanceof WorkOsError) return deleted;

    dependencies.eventBus.publish({ kind: "runUpdated", workspaceId: run.workspaceId, runId: run.id });
    return undefined;
  };
};

const endIfActive = async (dependencies: DeleteRunDependencies, run: Run): Promise<WorkOsError | undefined> => {
  if (!isRunActive(run.state)) return undefined;

  const stopped = await stopConversationIfStarted(dependencies.agentRuntime, run);
  if (stopped instanceof WorkOsError) return stopped;

  await dependencies.stopRunEnvironment(run);
  return undefined;
};

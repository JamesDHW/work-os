import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { InvalidRunTransitionError } from "@work-os/domain/runs/applyRunEvent";
import { isRunActive } from "@work-os/domain/runs/isRunActive";
import type { Run } from "@work-os/domain/runs/Run";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { AgentRuntime } from "./AgentRuntime.ts";
import { stopConversationIfStarted } from "./stopConversationIfStarted.ts";
import { findWorkspaceRun } from "./findWorkspaceRun.ts";
import type { RunStore } from "./RunStore.ts";
import type { StopRunEnvironment } from "./stopRunEnvironment.ts";
import type { TransitionRun } from "./transitionRun.ts";

export type StopRunInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId;
};

type StopRunDependencies = {
  readonly runStore: Pick<RunStore, "findRun">;
  readonly agentRuntime: Pick<AgentRuntime, "stopConversation">;
  readonly transitionRun: TransitionRun;
  readonly stopRunEnvironment: StopRunEnvironment;
};

export type StopRun = (input: StopRunInput) => Promise<Run | WorkOsError>;

// Moving to `stopped` closes the run's items and releases the hooks waiting on them (D72), so aborting the conversation
// never waits on an answer that will not come. The container goes last (D79).
export const createStopRun = (dependencies: StopRunDependencies): StopRun => {
  return async (input) => {
    const run = await findWorkspaceRun(dependencies.runStore, input.workspaceId, input.runId);
    if (run instanceof WorkOsError) return run;
    if (!isRunActive(run.state)) return new InvalidRunTransitionError(`A ${run.state.status} run cannot be stopped.`);

    const stopped = await dependencies.transitionRun({ run, event: { kind: "stopped" } });
    if (stopped instanceof WorkOsError) return stopped;

    const conversationStopped = await stopConversationIfStarted(dependencies.agentRuntime, run);
    if (conversationStopped instanceof WorkOsError) return conversationStopped;

    await dependencies.stopRunEnvironment(stopped);
    return stopped;
  };
};

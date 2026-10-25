import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelCall } from "@work-os/domain/models/ModelCall";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RunStore } from "../runs/RunStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { UsageStore } from "./UsageStore.ts";

export type ObservedModelCall = Omit<ModelCall, "workspaceId" | "runId" | "conversationId">;

export type RecordModelUsageInput = {
  readonly conversationId: string;
  /** The conversation's run, or null for the Home conversation, which names its workspace instead. */
  readonly runId: RunId | null;
  readonly workspaceId: WorkspaceId | null;
  readonly calls: readonly ObservedModelCall[];
};

type RecordModelUsageDependencies = {
  readonly usageStore: Pick<UsageStore, "recordModelCalls">;
  readonly runStore: Pick<RunStore, "findRun">;
  readonly logger: Logger;
};

export type RecordModelUsage = (input: RecordModelUsageInput) => Promise<undefined>;

/** Usage is bookkeeping: a failure to record it is logged and never stops a run. */
export const createRecordModelUsage = (dependencies: RecordModelUsageDependencies): RecordModelUsage => {
  return async (input) => {
    if (input.calls.length === 0) return undefined;

    const workspaceId = await resolveWorkspace(dependencies, input);
    if (workspaceId === null) return undefined;

    const calls = input.calls.map((call) => ({ ...call, workspaceId, runId: input.runId, conversationId: input.conversationId }));
    const recorded = await dependencies.usageStore.recordModelCalls(calls);
    if (recorded instanceof WorkOsError) {
      dependencies.logger.warn("Could not record model usage.", { message: recorded.message });
    }
    return undefined;
  };
};

const resolveWorkspace = async (dependencies: RecordModelUsageDependencies, input: RecordModelUsageInput): Promise<WorkspaceId | null> => {
  if (input.workspaceId !== null) return input.workspaceId;
  if (input.runId === null) return null;

  const run = await dependencies.runStore.findRun(input.runId);
  return run instanceof WorkOsError ? null : run.workspaceId;
};

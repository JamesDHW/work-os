import type { CapabilityCall } from "@work-os/domain/capabilities/CapabilityCall";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import type { UserId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CapabilityCallStatus, CapabilityCallStore } from "../capabilities/CapabilityCallStore.ts";
import type { CapabilityImplementation } from "../capabilities/CapabilityRegistry.ts";
import type { SystemClock } from "../system/SystemClock.ts";

export type HomeExecutionRequest = {
  readonly conversation: HomeConversation;
  readonly capability: CapabilityImplementation;
  readonly taskId: string;
  readonly call: CapabilityCall;
  /** The person who approved the call, or who last wrote to the Home agent when no approval was needed (D23). */
  readonly actingUserId: UserId;
};

type ExecuteHomeCapabilityDependencies = {
  readonly capabilityCallStore: Pick<CapabilityCallStore, "saveCapabilityCall">;
  readonly clock: SystemClock;
};

export type ExecuteHomeCapability = (request: HomeExecutionRequest) => Promise<string | WorkOsError>;

export const createExecuteHomeCapability = (dependencies: ExecuteHomeCapabilityDependencies): ExecuteHomeCapability => {
  return async (request) => {
    const pending = await saveCall(dependencies, request, "pending", null);
    if (pending instanceof WorkOsError) return pending;

    const result = await request.capability.execute({
      arguments: request.call.arguments,
      target: request.call.target,
      secret: null,
      runHostCommand: async () => new WorkOsError("The Home agent has no project folder to run commands in."),
      actor: {
        workspaceId: request.conversation.workspaceId,
        userId: request.actingUserId,
        trigger: { kind: "homeAgent", conversationId: request.conversation.conversationId },
        runId: null,
      },
    });
    const status = result instanceof WorkOsError ? "failed" : "succeeded";
    const resultText = result instanceof WorkOsError ? `Failed: ${result.message}` : result;
    const saved = await saveCall(dependencies, request, status, resultText);
    if (saved instanceof WorkOsError) return saved;

    return resultText;
  };
};

const saveCall = async (dependencies: ExecuteHomeCapabilityDependencies, request: HomeExecutionRequest, status: CapabilityCallStatus, result: string | null) => {
  return dependencies.capabilityCallStore.saveCapabilityCall({
    id: request.taskId,
    workspaceId: request.conversation.workspaceId,
    runId: null,
    capabilityId: request.call.capabilityId,
    target: request.call.target,
    arguments: request.call.arguments,
    status,
    result,
    createdAt: dependencies.clock.now(),
  });
};

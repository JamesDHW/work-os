import type { CapabilityCall } from "@work-os/domain/capabilities/CapabilityCall";
import { decideApproval } from "@work-os/domain/capabilities/decideApproval";
import type { GrantDuration } from "@work-os/domain/capabilities/Grant";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import { HOME_STANDARD_ID } from "@work-os/domain/home/home.constants";
import { isHomeCapability } from "@work-os/domain/home/isHomeCapability";
import type { UserId } from "@work-os/domain/identifiers/Identifiers";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CapabilityCallStore } from "../capabilities/CapabilityCallStore.ts";
import type { CapabilityImplementation, CapabilityRegistry } from "../capabilities/CapabilityRegistry.ts";
import type { GrantStore } from "../capabilities/GrantStore.ts";
import type { CallHomeCapabilityInput } from "./HomeToolHandlers.ts";
import type { HomeStore } from "./HomeStore.ts";
import type { ExecuteHomeCapability } from "./executeHomeCapability.ts";
import type { SeekHomeApproval } from "./seekHomeApproval.ts";

type CallHomeCapabilityDependencies = {
  readonly homeStore: Pick<HomeStore, "findHomeConversation">;
  readonly capabilityRegistry: Pick<CapabilityRegistry, "findCapability">;
  readonly capabilityCallStore: Pick<CapabilityCallStore, "findCapabilityCall">;
  readonly grantStore: Pick<GrantStore, "listGrants">;
  readonly seekHomeApproval: SeekHomeApproval;
  readonly executeHomeCapability: ExecuteHomeCapability;
};

export type CallHomeCapability = (input: CallHomeCapabilityInput) => Promise<string | WorkOsError>;

// The Home agent works like a supervised standard of its own (HOME_STANDARD_ID): reads go ahead, writes ask, and a
// write approved "for this standard" goes ahead quietly from then on. Approvals for one run make no sense here.
export const createCallHomeCapability = (dependencies: CallHomeCapabilityDependencies): CallHomeCapability => {
  return async (input) => {
    const earlierCall = await dependencies.capabilityCallStore.findCapabilityCall(input.taskId);
    if (earlierCall instanceof WorkOsError) return earlierCall;
    const hasSettledEarlier = earlierCall !== null && earlierCall.status !== "pending";
    if (hasSettledEarlier) return earlierCall.result ?? earlierCall.status;

    if (!isHomeCapability(input.capabilityId)) return `${input.capabilityId} is not available to the Home agent. It can only use workos.* capabilities.`;

    const conversation = await dependencies.homeStore.findHomeConversation(input.workspaceId);
    if (conversation instanceof WorkOsError) return conversation;
    if (conversation === null) return new NotFoundError("This workspace has no Home conversation.");

    const capability = await dependencies.capabilityRegistry.findCapability(input.workspaceId, input.capabilityId);
    if (capability instanceof WorkOsError) return `Capability ${input.capabilityId} is not available: ${capability.message}`;

    return authorizeAndExecute(dependencies, conversation, capability, input);
  };
};

const authorizeAndExecute = async (
  dependencies: CallHomeCapabilityDependencies,
  conversation: HomeConversation,
  capability: CapabilityImplementation,
  input: CallHomeCapabilityInput,
): Promise<string | WorkOsError> => {
  const grants = await dependencies.grantStore.listGrants(input.workspaceId);
  if (grants instanceof WorkOsError) return grants;

  const call: CapabilityCall = { runId: null, standardId: HOME_STANDARD_ID, capabilityId: input.capabilityId, target: input.target, arguments: input.arguments };
  const decision = decideApproval(capability.definition, call, grants, "supervised");
  const execute = (approvedCall: CapabilityCall, actingUserId: UserId) =>
    dependencies.executeHomeCapability({ conversation, capability, taskId: input.taskId, call: approvedCall, actingUserId });
  if (decision.kind === "allow") return execute(call, conversation.lastUserId);

  const approval = await dependencies.seekHomeApproval({ conversation, capability, taskId: input.taskId, call, durations: withoutRunDuration(decision.durations) });
  if (approval instanceof WorkOsError) return approval;
  if (approval.kind === "refused") return approval.message;

  return execute(approval.call, approval.approvedBy);
};

const withoutRunDuration = (durations: readonly GrantDuration[]): readonly GrantDuration[] => durations.filter((duration) => duration !== "run");

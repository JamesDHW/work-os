import { composeHomeInstructions } from "@work-os/domain/home/composeHomeInstructions";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import { isHomeCapability } from "@work-os/domain/home/isHomeCapability";
import type { UserId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CapabilityRegistry } from "../capabilities/CapabilityRegistry.ts";
import type { AgentRuntime } from "../runs/AgentRuntime.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { HomeStore } from "./HomeStore.ts";
import type { ReadHomeAgentDefaults } from "./readHomeAgentDefaults.ts";

type EnsureHomeConversationDependencies = {
  readonly homeStore: Pick<HomeStore, "findHomeConversation" | "saveHomeConversation">;
  readonly agentRuntime: Pick<AgentRuntime, "startHomeConversation">;
  readonly capabilityRegistry: Pick<CapabilityRegistry, "listCapabilities">;
  readonly readHomeAgentDefaults: ReadHomeAgentDefaults;
  readonly clock: SystemClock;
};

export type EnsureHomeConversation = (workspaceId: WorkspaceId, userId: UserId) => Promise<HomeConversation | WorkOsError>;

/** The workspace's one Home conversation (D54), started on first use; it acts for whoever used it last (D23). */
export const createEnsureHomeConversation = (dependencies: EnsureHomeConversationDependencies): EnsureHomeConversation => {
  return async (workspaceId, userId) => {
    const existing = await dependencies.homeStore.findHomeConversation(workspaceId);
    if (existing instanceof WorkOsError) return existing;

    const now = dependencies.clock.now();
    if (existing !== null) return dependencies.homeStore.saveHomeConversation({ ...existing, lastUserId: userId, updatedAt: now });

    const conversationId = await startConversation(dependencies, workspaceId);
    if (conversationId instanceof WorkOsError) return conversationId;

    return dependencies.homeStore.saveHomeConversation({ workspaceId, conversationId, lastUserId: userId, createdAt: now, updatedAt: now });
  };
};

const startConversation = async (dependencies: EnsureHomeConversationDependencies, workspaceId: WorkspaceId): Promise<string | WorkOsError> => {
  const [defaults, capabilities] = await Promise.all([dependencies.readHomeAgentDefaults(workspaceId), dependencies.capabilityRegistry.listCapabilities(workspaceId)]);
  if (defaults instanceof WorkOsError) return defaults;
  if (capabilities instanceof WorkOsError) return capabilities;

  const homeCapabilities = capabilities.filter((capability) => isHomeCapability(capability.id));
  const instructions = composeHomeInstructions(defaults.instructions, homeCapabilities);
  return dependencies.agentRuntime.startHomeConversation({ workspaceId, model: defaults.model, thinkingLevel: defaults.thinkingLevel, instructions });
};

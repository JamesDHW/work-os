import type { AgentDefaults } from "@work-os/domain/conversations/ConversationSettings";
import { HOME_AGENT_ID } from "@work-os/domain/home/home.constants";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { chooseRunModel } from "@work-os/domain/models/chooseRunModel";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";

export type ReadHomeAgentDefaults = (workspaceId: WorkspaceId) => Promise<(AgentDefaults & { readonly instructions: string }) | WorkOsError>;

/** The Home agent's own model (its tier, else its model, D59), thinking level and instructions. */
export const createReadHomeAgentDefaults = (workspacePackages: Pick<WorkspacePackages, "readAgent" | "readModelAliases">): ReadHomeAgentDefaults => {
  return async (workspaceId) => {
    const [agent, aliases] = await Promise.all([workspacePackages.readAgent(workspaceId, HOME_AGENT_ID), workspacePackages.readModelAliases(workspaceId)]);
    if (agent instanceof WorkOsError) return agent;
    if (aliases instanceof WorkOsError) return aliases;

    const model = chooseRunModel(agent, null, aliases);
    if (model instanceof WorkOsError) return model;
    return { model, thinkingLevel: agent.thinkingLevel, instructions: agent.instructions };
  };
};

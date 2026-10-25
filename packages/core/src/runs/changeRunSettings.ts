import type { ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";
import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ChangeConversationSettings } from "../conversations/changeConversationSettings.ts";
import type { EventBus } from "../events/EventBus.ts";
import { findWorkspaceRun } from "./findWorkspaceRun.ts";
import type { RunStore } from "./RunStore.ts";

export type ChangeRunSettingsInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId;
  readonly chosen: ChosenSettings;
};

type ChangeRunSettingsDependencies = {
  readonly runStore: Pick<RunStore, "findRun">;
  readonly changeConversationSettings: ChangeConversationSettings;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type ChangeRunSettings = (input: ChangeRunSettingsInput) => Promise<WorkOsError | undefined>;

/** D78: a run's composer changes the model and effort of its next turns; the spec keeps what the run started with. */
export const createChangeRunSettings = (dependencies: ChangeRunSettingsDependencies): ChangeRunSettings => {
  return async (input) => {
    const run = await findWorkspaceRun(dependencies.runStore, input.workspaceId, input.runId);
    if (run instanceof WorkOsError) return run;
    if (run.conversationId === null) return new InvalidRequestError("The run has not started its conversation yet.");

    const defaults = { model: run.spec.agent.model, thinkingLevel: run.spec.agent.thinkingLevel };
    const changed = await dependencies.changeConversationSettings({ conversationId: run.conversationId, chosen: input.chosen, defaults });
    if (changed instanceof WorkOsError) return changed;
    dependencies.eventBus.publish({ kind: "runUpdated", workspaceId: input.workspaceId, runId: input.runId });
    return undefined;
  };
};

import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SettingsStore } from "../system/SettingsStore.ts";
import { readSourceState, sourceStateKey, toSourceStatus, type SourceStatus } from "./sourceState.ts";
import type { TriggerSourceRegistry } from "./TriggerSourceRegistry.ts";

type ListSourceStatusesDependencies = {
  readonly triggerSourceRegistry: TriggerSourceRegistry;
  readonly settingsStore: SettingsStore;
};

export type SourceStatusView = SourceStatus & {
  readonly connectionKind: string;
};

export type ListSourceStatuses = (workspaceId: WorkspaceId) => Promise<readonly SourceStatusView[] | WorkOsError>;

export const createListSourceStatuses = (dependencies: ListSourceStatusesDependencies): ListSourceStatuses => {
  return async (workspaceId) => {
    const sources = await dependencies.triggerSourceRegistry.listTriggerSources(workspaceId);
    if (sources instanceof WorkOsError) return sources;

    const statuses = await Promise.all(
      sources.map(async (source) => {
        const state = await readSourceState(dependencies.settingsStore, sourceStateKey(workspaceId, source.definition.id));
        const status = toSourceStatus(source.definition.id, state instanceof WorkOsError ? {} : state);
        return { ...status, connectionKind: source.definition.connectionKind };
      }),
    );
    return statuses;
  };
};

import type { AgendaEntry } from "@work-os/domain/agenda/AgendaEntry";
import { overlapsRange } from "@work-os/domain/agenda/overlapsRange";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { TriggerSourceRegistry } from "../triggers/TriggerSourceRegistry.ts";
import type { AgendaStore } from "./AgendaStore.ts";

export type AgendaRange = {
  readonly from: string;
  readonly to: string;
};

type ListAgendaDependencies = {
  readonly agendaStore: Pick<AgendaStore, "readAgenda">;
  readonly triggerSourceRegistry: TriggerSourceRegistry;
};

export type ListAgenda = (workspaceId: WorkspaceId, range: AgendaRange) => Promise<readonly AgendaEntry[] | WorkOsError>;

/** Every source's entries that overlap the range, in start order. */
export const createListAgenda = (dependencies: ListAgendaDependencies): ListAgenda => {
  return async (workspaceId, range) => {
    const sources = await dependencies.triggerSourceRegistry.listTriggerSources(workspaceId);
    if (sources instanceof WorkOsError) return sources;

    const agendas = await Promise.all(sources.map(async (source) => dependencies.agendaStore.readAgenda(workspaceId, source.definition.id)));
    const failure = agendas.find((agenda) => agenda instanceof WorkOsError);
    if (failure !== undefined) return failure;

    return agendas
      .flatMap((agenda) => (agenda instanceof WorkOsError ? [] : agenda))
      .filter((entry) => overlapsRange(entry, range.from, range.to))
      .toSorted((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt));
  };
};

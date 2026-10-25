import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { describeSignalOrigin } from "@work-os/domain/routing/describeSignalOrigin";
import { routeSignal } from "@work-os/domain/routing/routeSignal";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { SignalFilter } from "@work-os/domain/triggers/SignalFilter";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SignalStore } from "../triggers/SignalStore.ts";
import { UNROUTED_SIGNAL_WINDOW } from "./routing.constants.ts";
import type { RoutingRuleStore } from "./RoutingRuleStore.ts";

/** A source and origin whose recent signals no project claims, for the Home agent to propose a rule for (D66). */
export type UnroutedOrigin = {
  readonly source: string;
  readonly filter: SignalFilter;
  readonly signalCount: number;
  readonly lastTitle: string;
  readonly lastSeenAt: string;
};

type ListUnroutedOriginsDependencies = {
  readonly signalStore: Pick<SignalStore, "listSignals">;
  readonly routingRuleStore: RoutingRuleStore;
};

export type ListUnroutedOrigins = (workspaceId: WorkspaceId) => Promise<readonly UnroutedOrigin[] | WorkOsError>;

type Placed = { readonly signal: Signal; readonly filter: SignalFilter };

export const createListUnroutedOrigins = (dependencies: ListUnroutedOriginsDependencies): ListUnroutedOrigins => {
  return async (workspaceId) => {
    const [signals, rules] = await Promise.all([
      dependencies.signalStore.listSignals(workspaceId, { limit: UNROUTED_SIGNAL_WINDOW }),
      dependencies.routingRuleStore.listRoutingRules(workspaceId),
    ]);
    if (signals instanceof WorkOsError) return signals;
    if (rules instanceof WorkOsError) return rules;

    const unplaced = signals.filter((signal) => routeSignal(rules, signal) === null).flatMap(withOrigin);
    const groups = Map.groupBy(unplaced, (placed) => `${placed.signal.source}\u0000${placed.filter.field}\u0000${placed.filter.value.toLowerCase()}`);
    return [...groups.values()].flatMap(toUnroutedOrigin);
  };
};

const withOrigin = (signal: Signal): readonly Placed[] => {
  const filter = describeSignalOrigin(signal);
  return filter === null ? [] : [{ signal, filter }];
};

// Signals arrive newest first, so the first of each group is the latest.
const toUnroutedOrigin = (group: readonly Placed[]): readonly UnroutedOrigin[] => {
  const [latest] = group;
  if (latest === undefined) return [];

  return [{ source: latest.signal.source, filter: latest.filter, signalCount: group.length, lastTitle: latest.signal.title, lastSeenAt: latest.signal.seenAt }];
};

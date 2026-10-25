import { toProjectId, toSignalId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { RoutingRule } from "@work-os/domain/routing/RoutingRule";
import { routeSignal } from "@work-os/domain/routing/routeSignal";
import { matchesSignal } from "@work-os/domain/triggers/matchesSignal";
import type { Signal } from "@work-os/domain/triggers/Signal";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { RoutingRuleStore } from "../routing/RoutingRuleStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { FireTrigger } from "./fireTrigger.ts";
import type { SavedSignal, SignalStore } from "./SignalStore.ts";
import type { SignalDraft } from "./TriggerSourceRegistry.ts";
import type { TriggerStore } from "./TriggerStore.ts";

export type ReceiveSignalsInput = {
  readonly workspaceId: WorkspaceId;
  readonly source: string;
  readonly drafts: readonly SignalDraft[];
  readonly now: string;
};

type ReceiveSignalsDependencies = {
  readonly signalStore: Pick<SignalStore, "saveSignal">;
  readonly routingRuleStore: RoutingRuleStore;
  readonly triggerStore: Pick<TriggerStore, "listTriggers">;
  readonly fireTrigger: FireTrigger;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly logger: Logger;
};

export type ReceiveSignals = (input: ReceiveSignalsInput) => Promise<readonly Signal[] | WorkOsError>;

/**
 * Places signals the source could not place by the workspace's routing rules (D66), stores new signals once each and
 * fires the event triggers they match. Returns the signals that were new.
 */
export const createReceiveSignals = (dependencies: ReceiveSignalsDependencies): ReceiveSignals => {
  return async (input) => {
    const rules = await rulesFor(dependencies, input);
    if (rules instanceof WorkOsError) return rules;

    const signals = input.drafts.map((draft) => toSignal(dependencies, input, draft)).map((signal) => ({ ...signal, projectId: routeSignal(rules, signal) }));
    const saved = await Promise.all(signals.map((signal) => dependencies.signalStore.saveSignal(signal)));
    const failure = saved.find((result) => result instanceof WorkOsError);
    if (failure !== undefined) return failure;

    const newSignals = saved.flatMap(newSignalOf);
    if (newSignals.length === 0) return [];

    const triggers = await dependencies.triggerStore.listTriggers(input.workspaceId);
    if (triggers instanceof WorkOsError) return triggers;

    const firings = newSignals.flatMap((signal) =>
      triggers.filter((trigger) => matchesSignal(trigger, signal)).map((trigger) => dependencies.fireTrigger({ trigger, signal, firedAt: input.now })),
    );
    for (const firing of await Promise.all(firings)) {
      if (firing instanceof WorkOsError) {
        dependencies.logger.warn("An event trigger could not fire.", { message: firing.message });
      }
    }
    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId: input.workspaceId });
    return newSignals;
  };
};

// Routing rules are files; read them only when a signal needs one.
const rulesFor = async (dependencies: ReceiveSignalsDependencies, input: ReceiveSignalsInput): Promise<readonly RoutingRule[] | WorkOsError> => {
  const needsRouting = input.drafts.some((draft) => draft.projectId === null);
  if (!needsRouting) return [];

  return dependencies.routingRuleStore.listRoutingRules(input.workspaceId);
};

const newSignalOf = (result: SavedSignal | WorkOsError): readonly Signal[] => {
  if (result instanceof WorkOsError) return [];

  return result.isNew ? [result.signal] : [];
};

const toSignal = (dependencies: ReceiveSignalsDependencies, input: ReceiveSignalsInput, draft: SignalDraft): Signal => ({
  ...draft,
  id: toSignalId(dependencies.randomSource.createId()),
  workspaceId: input.workspaceId,
  source: input.source,
  projectId: draft.projectId === null ? null : toProjectId(draft.projectId),
  seenAt: input.now,
});

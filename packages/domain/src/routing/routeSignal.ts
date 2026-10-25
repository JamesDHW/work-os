import type { ProjectId } from "../identifiers/Identifiers.ts";
import { matchesFilters } from "../triggers/matchesFilters.ts";
import type { Signal } from "../triggers/Signal.ts";
import type { RoutingRule } from "./RoutingRule.ts";

/** The project the first matching rule names (rules are in name order), or null. Signals that already name a project keep it. */
export const routeSignal = (rules: readonly RoutingRule[], signal: Signal): ProjectId | null => {
  if (signal.projectId !== null) return signal.projectId;

  const rule = rules.find((candidate) => candidate.source === signal.source && matchesFilters([candidate.filter], signal));
  return rule?.projectId ?? null;
};

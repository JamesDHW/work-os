import type { ProjectId } from "../identifiers/Identifiers.ts";
import type { SignalFilter } from "../triggers/SignalFilter.ts";

/**
 * "Signals from this origin belong to that project" (D66): proposed by the Home agent, approved by a person, then
 * applied without a model call to every later signal the source does not place itself.
 */
export type RoutingRule = {
  /** The note name under `memory/routing/`. */
  readonly name: string;
  readonly source: string;
  readonly filter: SignalFilter;
  readonly projectId: ProjectId;
};

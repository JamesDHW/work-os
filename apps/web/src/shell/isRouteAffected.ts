import type { ServerEvent } from "./ServerEvent.ts";
import { ROUTES_BY_EVENT, RUN_ROUTE_ID } from "./shell.constants.ts";

export type RouteMatchSummary = {
  readonly routeId: string;
  readonly params: Readonly<Record<string, string | undefined>>;
};

/** Whether any of the events changes data this route shows; the run page only cares about its own run. */
export const isRouteAffected = (match: RouteMatchSummary, events: readonly ServerEvent[]): boolean =>
  events.some((event) => isAffectedBy(match, event));

const isAffectedBy = (match: RouteMatchSummary, event: ServerEvent): boolean => {
  const routeIds: readonly string[] = ROUTES_BY_EVENT[event.kind];
  if (!routeIds.includes(match.routeId)) return false;
  if (match.routeId !== RUN_ROUTE_ID) return true;

  const isAboutAnotherRun = event.kind === "runUpdated" && event.runId !== match.params["runId"];
  return !isAboutAnotherRun;
};

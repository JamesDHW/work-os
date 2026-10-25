import { describe, expect, it } from "vitest";

import { isRouteAffected } from "./isRouteAffected.ts";

const runPage = { routeId: "/w/$workspaceId/runs/$runId/", params: { workspaceId: "w1", runId: "run-1" } };
const runsList = { routeId: "/w/$workspaceId/runs/", params: { workspaceId: "w1" } };
const layout = { routeId: "/w/$workspaceId", params: { workspaceId: "w1" } };

describe("isRouteAffected", () => {
  it("reloads the run page only for its own run", () => {
    expect(isRouteAffected(runPage, [{ kind: "runUpdated", runId: "run-1" }])).toBe(true);
    expect(isRouteAffected(runPage, [{ kind: "runUpdated", runId: "run-2" }])).toBe(false);
  });

  it("reloads lists for any run", () => {
    expect(isRouteAffected(runsList, [{ kind: "runUpdated", runId: "run-2" }])).toBe(true);
  });

  it("leaves routes alone that show nothing the events change", () => {
    expect(isRouteAffected(layout, [{ kind: "runUpdated", runId: "run-1" }])).toBe(false);
    expect(isRouteAffected(runsList, [{ kind: "runnersUpdated", runId: null }])).toBe(false);
  });

  it("reloads the workspace layout for its pending count when the inbox changes", () => {
    expect(isRouteAffected(layout, [{ kind: "inboxUpdated", runId: null }])).toBe(true);
  });
});

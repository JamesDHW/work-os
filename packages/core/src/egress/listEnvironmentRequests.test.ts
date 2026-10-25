import { describe, expect, it } from "vitest";

import { toEnvironmentId, toObservationId, toRunId, toStandardId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Observation } from "@work-os/domain/observations/Observation";
import type { Run } from "@work-os/domain/runs/Run";

import { startedRun } from "../triggers/triggerFixtures.test.ts";
import { createListEnvironmentRequests } from "./listEnvironmentRequests.ts";

const otherRun: Run = { ...startedRun, id: toRunId("run-2"), spec: { ...startedRun.spec, environment: { id: toEnvironmentId("node"), devcontainer: {}, egress: [] } } };

const observed = (id: string, kind: Observation["kind"], host: string, runId: string, createdAt: string): Observation => ({
  id: toObservationId(id),
  workspaceId: toWorkspaceId("workspace-1"),
  runId: toRunId(runId),
  standardId: toStandardId("task"),
  kind,
  detail: { host },
  source: { kind: "run", runId },
  quote: null,
  createdAt,
});

// Newest first, as the store lists them.
const observations: readonly Observation[] = [
  observed("o4", "egressBlocked", "pypi.org", "run-1", "2026-10-25T10:04:00.000Z"),
  observed("o3", "egressMasked", "api.github.com", "run-1", "2026-10-25T10:03:00.000Z"),
  observed("o2", "egressBlocked", "pypi.org", "run-1", "2026-10-25T10:02:00.000Z"),
  observed("o1", "egressBlocked", "crates.io", "run-2", "2026-10-25T10:01:00.000Z"),
  observed("o0", "checkFailed", "pypi.org", "run-1", "2026-10-25T10:00:00.000Z"),
];

const listRequests = createListEnvironmentRequests({
  observationStore: { listObservations: async () => observations },
  runStore: { listRuns: async () => [startedRun, otherRun] },
});

describe("listEnvironmentRequests", () => {
  it("groups blocks and masks of the environment's runs by host, latest first", async () => {
    const requests = await listRequests(toWorkspaceId("workspace-1"), toEnvironmentId("default"));

    expect(requests).toEqual([
      { host: "pypi.org", outcome: "blocked", count: 2, lastAt: "2026-10-25T10:04:00.000Z", lastRunId: "run-1", standardId: "task" },
      { host: "api.github.com", outcome: "masked", count: 1, lastAt: "2026-10-25T10:03:00.000Z", lastRunId: "run-1", standardId: "task" },
    ]);
  });

  it("lists only the runs of the environment asked for", async () => {
    const requests = await listRequests(toWorkspaceId("workspace-1"), toEnvironmentId("node"));

    expect(requests).toEqual([{ host: "crates.io", outcome: "blocked", count: 1, lastAt: "2026-10-25T10:01:00.000Z", lastRunId: "run-2", standardId: "task" }]);
  });
});

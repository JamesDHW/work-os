import { describe, expect, it } from "vitest";

import { toRunId, toRunnerId } from "@work-os/domain/identifiers/Identifiers";
import type { RunnerRequest } from "@work-os/domain/runners/RunnerRequest";
import type { Run } from "@work-os/domain/runs/Run";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { startedRun } from "../triggers/triggerFixtures.test.ts";
import { createSweepRunnerEnvironments } from "./sweepRunnerEnvironments.ts";

const silentLogger = { info: () => undefined, warn: () => undefined, error: () => undefined };

const runOn = (id: string, runnerId: string, status: "running" | "reviewing" | "completed"): Run => ({
  ...startedRun,
  id: toRunId(id),
  spec: { ...startedRun.spec, project: { ...startedRun.spec.project, runnerId: toRunnerId(runnerId) } },
  state: status === "completed" ? { status: "completed", outcome: "accepted" } : { status },
});

describe("sweepRunnerEnvironments (D79)", () => {
  it("keeps the containers of this machine's active runs, reviews included, and asks it to remove the rest", async () => {
    const requests: RunnerRequest[] = [];
    const sweep = createSweepRunnerEnvironments({
      runStore: { listActiveRuns: async () => [runOn("run-a", "runner-1", "running"), runOn("run-b", "runner-1", "reviewing"), runOn("run-c", "runner-2", "running"), runOn("run-d", "runner-1", "completed")] },
      // The fake records the request and answers as an offline machine would; the sweep only logs that.
      runnerGateway: { request: async (_runnerId, request) => (requests.push(request), new WorkOsError("recorded")) },
      logger: silentLogger,
    });

    await sweep(toRunnerId("runner-1"));

    expect(requests).toEqual([{ kind: "sweepEnvironments", activeRunIds: ["run-a", "run-b"] }]);
  });
});

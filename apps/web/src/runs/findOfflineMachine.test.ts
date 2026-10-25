import { describe, expect, it } from "vitest";

import type { Runner, RunSummary } from "#web/api/apiTypes.ts";
import { findOfflineMachine } from "./findOfflineMachine.ts";

const projects = [{ id: "p1", location: { runnerId: "r1", path: "/work" } }];
const runner: Runner = { id: "r1", name: "Mac", platform: "darwin", isOnline: false, lastSeenAt: null, pairedAt: "" };
const running: Pick<RunSummary, "projectId" | "state"> = { projectId: "p1", state: { status: "running" } };
const completed: Pick<RunSummary, "projectId" | "state"> = { projectId: "p1", state: { status: "completed", outcome: "accepted" } };

describe("findOfflineMachine", () => {
  it("names the offline machine of an active run only", () => {
    expect(findOfflineMachine(running, projects, [runner])?.name).toBe("Mac");
    expect(findOfflineMachine(completed, projects, [runner])).toBeNull();
    expect(findOfflineMachine(running, projects, [{ ...runner, isOnline: true }])).toBeNull();
  });
});

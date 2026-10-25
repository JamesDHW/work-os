import { describe, expect, it } from "vitest";

import { describeRunContainers } from "./describeRunContainers.ts";

describe("describeRunContainers", () => {
  it("lists each run container with its status", () => {
    expect(describeRunContainers("")).toEqual({ name: "Run containers", status: "ok", detail: "none" });
    expect(describeRunContainers("run-1\tUp 2 minutes\nrun-2\tExited (0) 10 hours ago\n").detail).toBe("2\n    run run-1: Up 2 minutes\n    run run-2: Exited (0) 10 hours ago");
  });
});

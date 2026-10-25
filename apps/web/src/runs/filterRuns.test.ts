import { describe, expect, it } from "vitest";

import type { RunSummary } from "#web/api/apiTypes.ts";
import { filterRuns, type RunFilters } from "./filterRuns.ts";

const run = (id: string, overrides: Partial<RunSummary>): RunSummary => ({
  id,
  projectId: "p1",
  standardId: "task",
  prompt: `Prompt ${id}`,
  trigger: { kind: "manual" },
  state: { status: "running" },
  summary: null,
  totalTokens: 0,
  createdAt: "2026-10-25T10:00:00.000Z",
  updatedAt: "2026-10-25T10:00:00.000Z",
  ...overrides,
});

const everything: RunFilters = { query: "", status: "all", standardId: "", projectId: "", trigger: "all" };
const runs = [
  run("a", {}),
  run("b", { state: { status: "failed", message: "boom" }, standardId: "plan" }),
  run("c", { state: { status: "reviewing" }, projectId: "p2", trigger: { kind: "homeAgent", conversationId: "1" } }),
];

describe("filterRuns", () => {
  it("keeps everything with no filters", () => {
    expect(filterRuns(runs, everything)).toHaveLength(3);
  });

  it("filters by status group, standard, project, trigger and text", () => {
    expect(filterRuns(runs, { ...everything, status: "failed" }).map((candidate) => candidate.id)).toEqual(["b"]);
    expect(filterRuns(runs, { ...everything, status: "waiting" }).map((candidate) => candidate.id)).toEqual(["c"]);
    expect(filterRuns(runs, { ...everything, standardId: "plan" }).map((candidate) => candidate.id)).toEqual(["b"]);
    expect(filterRuns(runs, { ...everything, projectId: "p2", trigger: "homeAgent" }).map((candidate) => candidate.id)).toEqual(["c"]);
    expect(filterRuns(runs, { ...everything, query: "prompt a" }).map((candidate) => candidate.id)).toEqual(["a"]);
  });
});

import { describe, expect, it } from "vitest";

import { toEnvironmentId, toRunnerId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { startedRun } from "../triggers/triggerFixtures.test.ts";
import type { SaveProjectSummaryInput } from "./ProjectKnowledgeStore.ts";
import { createUpdateProjectSummary } from "./updateProjectSummary.ts";

const project: Project = {
  id: startedRun.projectId,
  workspaceId: startedRun.workspaceId,
  name: "Demo",
  location: { runnerId: toRunnerId("runner-1"), path: "/work/app" },
  environmentId: toEnvironmentId("default"),
  connectionIds: [],
  settings: {},
  standards: [],
  createdAt: startedRun.createdAt,
};

const call = { id: "c1", provider: "lmstudio", model: "small", thinkingLevel: "off" as const, inputTokens: 1, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, cost: 0, calledAt: "" };

const setUp = (complete: () => Promise<{ readonly text: string; readonly call: typeof call } | WorkOsError>) => {
  const saved: SaveProjectSummaryInput[] = [];
  const prompts: { readonly model: unknown; readonly prompt: string }[] = [];
  const warnings: string[] = [];
  const update = createUpdateProjectSummary({
    projectStore: { findProject: async () => project },
    projectKnowledgeStore: { readProjectKnowledge: async () => ({ summary: null, notes: [] }), saveProjectSummary: async (input) => (saved.push(input), undefined) },
    workspacePackages: { readModelAliases: async () => ({ default: "lmstudio/big", fast: "lmstudio/small" }) },
    textModel: {
      complete: async (input) => {
        prompts.push(input);
        return complete();
      },
    },
    recordModelUsage: async () => undefined,
    clock: { now: () => "2026-10-25T10:00:00.000Z" },
    logger: { info: () => undefined, warn: (message) => { warnings.push(message); }, error: () => undefined },
  });
  return { update, saved, prompts, warnings };
};

describe("updateProjectSummary", () => {
  it("asks the fast tier and saves the answer with the run as its source", async () => {
    const { update, saved, prompts } = setUp(async () => ({ text: "Demo writes files.", call }));

    await update({ ...startedRun, summary: "Wrote hello.txt" });

    expect(prompts).toMatchObject([{ model: { provider: "lmstudio", modelId: "small" } }]);
    expect(saved).toMatchObject([{ markdown: "Demo writes files.", source: { kind: "run", id: "run-1", quote: "Wrote hello.txt" } }]);
  });

  it("logs a failed model call and saves nothing", async () => {
    const { update, saved, warnings } = setUp(async () => new WorkOsError("offline"));

    await update(startedRun);

    expect(saved).toEqual([]);
    expect(warnings).toEqual(["Could not update the project summary."]);
  });
});

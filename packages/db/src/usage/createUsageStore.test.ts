import { mkdtemp, rm } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { toRunId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelCall } from "@work-os/domain/models/ModelCall";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { openDatabase, type OpenedDatabase } from "../openDatabase.ts";
import { createUsageStore } from "./createUsageStore.ts";

const folder = { path: "" };
const opened = new Set<OpenedDatabase>();

const call = (id: string, overrides: Partial<ModelCall>): ModelCall => ({
  id,
  workspaceId: toWorkspaceId("workspace-1"),
  runId: toRunId("run-1"),
  conversationId: "conversation-1",
  provider: "anthropic",
  model: "claude",
  thinkingLevel: "medium",
  inputTokens: 100,
  outputTokens: 20,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  cost: 0.01,
  calledAt: "2026-10-25T09:00:00.000Z",
  ...overrides,
});

beforeEach(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-usage-"));
});

afterEach(async () => {
  for (const database of opened) {
    database.close();
  }
  opened.clear();
  await rm(folder.path, { recursive: true, force: true });
});

describe("createUsageStore", () => {
  it("records each call once and totals them by run and by provider", async () => {
    const database = await openDatabase(join(folder.path, "work-os.sqlite"));
    if (database instanceof WorkOsError) return expect.unreachable(database.message);
    opened.add(database);
    const store = createUsageStore(database.database);

    await store.recordModelCalls([call("a", {}), call("b", { provider: "lmstudio", cost: 0 })]);
    await store.recordModelCalls([call("a", { inputTokens: 999 }), call("c", { runId: null, calledAt: "2026-09-01T00:00:00.000Z" })]);

    expect(await store.listRunCalls(toRunId("run-1"))).toHaveLength(2);
    expect(await store.totalsByRun(toWorkspaceId("workspace-1"))).toMatchObject([{ runId: "run-1", calls: 2, inputTokens: 200, outputTokens: 40 }]);
    const providers = await store.totalsByProvider(toWorkspaceId("workspace-1"), "2026-10-01T00:00:00.000Z");
    if (providers instanceof WorkOsError) return expect.unreachable(providers.message);
    expect(providers.toSorted((first, second) => first.provider.localeCompare(second.provider))).toMatchObject([
      { provider: "anthropic", calls: 1, cost: 0.01 },
      { provider: "lmstudio", calls: 1, cost: 0 },
    ]);
  });
});

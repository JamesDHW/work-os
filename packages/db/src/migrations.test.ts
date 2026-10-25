import { copyFile, mkdtemp, rm } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { toRunId, toTriggerId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createInboxStore } from "./inbox/createInboxStore.ts";
import { openDatabase, type OpenedDatabase } from "./openDatabase.ts";
import { createSignalStore } from "./triggers/createSignalStore.ts";
import { createTriggerStore } from "./triggers/createTriggerStore.ts";
import { createUsageStore } from "./usage/createUsageStore.ts";

// Ids in fixtures/phase-2.sqlite (see fixtures/README.md).
const workspaceId = toWorkspaceId("1d16d39d-5f5f-4bcf-b653-888e28511a01");
const triggerId = toTriggerId("e2f4eb61-70fe-4e3d-a86a-7b0b4b0cb9da");
const runId = toRunId("fe71f058-02f7-4c10-a7c6-5bbb8583697c");
const fixture = new URL("../fixtures/phase-2.sqlite", import.meta.url).pathname;
const folder = { path: "" };
const openedDatabases: OpenedDatabase[] = [];

// Opening twice proves the migrations are applied once and are harmless when the server starts again.
const migrateFixture = async (): Promise<OpenedDatabase> => {
  const path = join(folder.path, "work-os.sqlite");
  await copyFile(fixture, path);
  const first = await openDatabase(path);
  if (first instanceof WorkOsError) return expect.unreachable(first.message);
  first.close();
  const second = await openDatabase(path);
  if (second instanceof WorkOsError) return expect.unreachable(second.message);
  openedDatabases.push(second);
  return second;
};

beforeEach(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-migrations-"));
});

afterEach(async () => {
  for (const opened of openedDatabases.splice(0)) {
    opened.close();
  }
  await rm(folder.path, { recursive: true, force: true });
});

describe("migrating a phase 2 database (D72)", () => {
  it("moves FYI items to signals on Home and keeps their trigger's project", async () => {
    const { database } = await migrateFixture();

    const signals = await createSignalStore(database).listSignals(workspaceId, { source: "workos", limit: 10 });
    if (signals instanceof WorkOsError) return expect.unreachable(signals.message);
    const notes = signals.map((signal) => ({ kind: signal.kind, title: signal.title, hasProject: signal.projectId !== null, text: signal.payload["text"] }));
    expect(notes.toSorted((first, second) => first.kind.localeCompare(second.kind))).toEqual([
      { kind: "workos.note", title: "Daily brief", hasProject: false, text: "Three meetings today." },
      expect.objectContaining({ kind: "workos.triggerObserved", title: "Watch: scheduled", hasProject: true }),
    ]);
    expect(await createTriggerStore(database).listFirings(triggerId, 10)).toEqual([expect.objectContaining({ outcome: "observed", inboxItemId: null })]);
  });

  it("keeps only questions and approvals, closes withdrawn items and leaves the active runs' items open", async () => {
    const { database } = await migrateFixture();

    const inboxItems = await createInboxStore(database).listInboxItems(workspaceId);
    if (inboxItems instanceof WorkOsError) return expect.unreachable(inboxItems.message);
    const states = Object.fromEntries(inboxItems.map((inboxItem) => [inboxItem.payload.kind, inboxItem.state]));
    expect(inboxItems).toHaveLength(3);
    expect(states).toEqual({
      review: { status: "open" },
      question: { status: "open" },
      approval: { status: "closed", reason: "runStopped", closedAt: "2026-10-25T09:19:00.000Z" },
    });
  });

  it("keeps phase 2 model usage, with no thinking level recorded (D78)", async () => {
    const { database } = await migrateFixture();

    const calls = await createUsageStore(database).listRunCalls(runId);
    if (calls instanceof WorkOsError) return expect.unreachable(calls.message);
    expect(calls).toHaveLength(3);
    expect(calls.map((call) => call.thinkingLevel)).toEqual([null, null, null]);
  });
});

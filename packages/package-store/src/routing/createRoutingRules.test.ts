import { mkdir, mkdtemp, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";

import { createRoutingRules } from "./createRoutingRules.ts";

const folder = { path: "" };
const workspaceId = toWorkspaceId("workspace-1");

const rule = [
  "---",
  "route:",
  '  source: "slack"',
  "  field: channel",
  "  operator: equals",
  '  value: "C-general"',
  '  project: "project-1"',
  "sources:",
  '  - kind: "home"',
  '    id: "conversation-1"',
  '    quote: "general is the app team"',
  'saved: "2026-10-25T10:00:00.000Z"',
  "---",
  "The app team talks in #general.",
  "",
].join("\n");

beforeAll(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-routing-"));
  const routing = join(folder.path, workspaceId, "memory", "routing");
  await mkdir(routing, { recursive: true });
  await writeFile(join(routing, "slack-general.md"), rule);
  await writeFile(join(routing, "broken.md"), "---\nroute: {}\n---\nNo source.\n");
});

afterAll(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("createRoutingRules", () => {
  it("reads every rule note in memory/routing and skips those that do not parse", async () => {
    const rules = await createRoutingRules({ workspacesDirectory: folder.path }).listRoutingRules(workspaceId);

    expect(rules).toEqual([{ name: "slack-general", source: "slack", filter: { field: "channel", operator: "equals", value: "C-general" }, projectId: "project-1" }]);
  });

  it("has no rules for a workspace without any", async () => {
    expect(await createRoutingRules({ workspacesDirectory: folder.path }).listRoutingRules(toWorkspaceId("workspace-2"))).toEqual([]);
  });
});

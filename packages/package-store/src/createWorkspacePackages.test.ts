import { mkdtemp, readFile, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { toAgentId, toCapabilityId, toEnvironmentId, toStandardId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createWorkspacePackages } from "./createWorkspacePackages.ts";
import { createCapabilityRegistry } from "./extensions/createCapabilityRegistry.ts";

const bundledDirectory = new URL("../../../bundled", import.meta.url).pathname;
const workspace = { id: toWorkspaceId("workspace-1"), name: "Ada's workspace", kind: "personal", createdAt: "2026-10-04T10:00:00.000Z" } as const;
const folder = { path: "" };

const createPackages = () =>
  createWorkspacePackages({ workspacesDirectory: folder.path, bundledDirectory, installedDirectory: join(folder.path, "packages"), chooseDefaultModel: async () => "faux/scripted" });

beforeEach(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-packages-"));
});

afterEach(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("createWorkspacePackages", () => {
  it("creates a workspace package that sees the bundled standards, agent and environment", async () => {
    const packages = createPackages();
    const revision = await packages.ensurePackage(workspace);

    expect(revision).toMatch(/^[0-9a-f]{40}$/u);
    const standards = await packages.listStandards(workspace.id);
    if (standards instanceof WorkOsError) return expect.unreachable(standards.message);
    expect(standards.map((standard) => standard.id)).toEqual([
      "author-standard",
      "code-change",
      "daily-brief",
      "improve-standard",
      "reply-to-email",
      "reply-to-slack",
      "respond-to-pr-review",
      "review-pull-request",
      "task",
      "technical-plan",
      "triage-email",
      "write-post",
    ]);
    expect(await packages.readAgent(workspace.id, toAgentId("default"))).toMatchObject({ model: "default", thinkingLevel: "medium" });
    expect(await packages.readEnvironment(workspace.id, toEnvironmentId("default"))).toMatchObject({ egress: [] });
    expect(await packages.readModelAliases(workspace.id)).toEqual({ default: "faux/scripted" });
  });

  it("saves an edited standard as a commit that overrides the bundled one", async () => {
    const packages = createPackages();
    const firstRevision = await packages.ensurePackage(workspace);
    const bundled = await packages.readStandard(workspace.id, toStandardId("task"));
    if (bundled instanceof WorkOsError) return expect.unreachable(bundled.message);

    await packages.saveStandard(workspace.id, { ...bundled, criteria: "- Only what was asked.", method: "1. Read first." });

    expect(await packages.readStandard(workspace.id, toStandardId("task"))).toMatchObject({ criteria: "- Only what was asked.", method: "1. Read first." });
    expect(await packages.readRevision(workspace.id)).not.toBe(firstRevision);
  });
});

describe("createCapabilityRegistry", () => {
  it("lists the capabilities of every built-in package, with no extends (D71)", async () => {
    await createPackages().ensurePackage(workspace);
    const registry = createCapabilityRegistry({ workspacesDirectory: folder.path, bundledDirectory, installedDirectory: join(folder.path, "packages"), onPackageChanged: () => undefined, workosOperations: () => null, httpRewrites: [] });

    const capabilities = await registry.listCapabilities(workspace.id);
    if (capabilities instanceof WorkOsError) return expect.unreachable(capabilities.message);

    const ids = capabilities.map((capability) => capability.id);
    expect(ids.slice(0, 3)).toEqual(["workos.memory.read", "workos.memory.search", "workos.memory.save"]);
    expect(ids).toEqual(expect.arrayContaining(["calendar.events.read", "email.message.send", "github.pr.create", "git.push", "slack.message.send", "workos.inbox.note"]));
    expect(await readFile(join(folder.path, workspace.id, "workos.yaml"), "utf8")).toContain("extends: []");
  });

  it("drops built-in names from an older workspace's extends and keeps the plugins", async () => {
    const packages = createPackages();
    await packages.ensurePackage(workspace);
    const manifestPath = join(folder.path, workspace.id, "workos.yaml");
    await writeFile(manifestPath, "# Ada's\nname: Ada's workspace\nextends:\n  - base\n  - github\n  - writing\nmodels:\n  default: faux/scripted\n");

    const changes = await packages.upgradePackage(workspace.id);
    const again = await packages.upgradePackage(workspace.id);

    expect(changes).toEqual(["Dropped built-in packages from extends (D71)."]);
    expect(again).toEqual([]);
    const manifest = await readFile(manifestPath, "utf8");
    expect(manifest).toContain("# Ada's");
    expect(manifest).toContain("- writing");
    expect(manifest).not.toContain("- github");
  });

  it("refuses to save a standard whose frontmatter does not parse", async () => {
    await createPackages().ensurePackage(workspace);
    const registry = createCapabilityRegistry({ workspacesDirectory: folder.path, bundledDirectory, installedDirectory: join(folder.path, "packages"), onPackageChanged: () => undefined, workosOperations: () => null, httpRewrites: [] });
    const saveStandard = await registry.findCapability(workspace.id, toCapabilityId("workos.standard.save"));
    if (saveStandard instanceof WorkOsError) return expect.unreachable(saveStandard.message);

    const result = await saveStandard.execute({
      arguments: { standardMarkdown: "no frontmatter here" },
      target: "weekly-report",
      secret: null,
      runHostCommand: async () => ({ exitCode: 0, output: "", isTimedOut: false }),
      actor: { workspaceId: workspace.id, userId: null, trigger: { kind: "manual" }, runId: null },
    });

    expect(result).toBeInstanceOf(WorkOsError);
  });

  it("saves memory notes with the caller as their first source", async () => {
    await createPackages().ensurePackage(workspace);
    const registry = createCapabilityRegistry({ workspacesDirectory: folder.path, bundledDirectory, installedDirectory: join(folder.path, "packages"), onPackageChanged: () => undefined, workosOperations: () => null, httpRewrites: [] });
    const saveMemory = await registry.findCapability(workspace.id, toCapabilityId("workos.memory.save"));
    const searchMemory = await registry.findCapability(workspace.id, toCapabilityId("workos.memory.search"));
    if (saveMemory instanceof WorkOsError) return expect.unreachable(saveMemory.message);
    if (searchMemory instanceof WorkOsError) return expect.unreachable(searchMemory.message);
    const execution = {
      secret: null,
      runHostCommand: async () => ({ exitCode: 0, output: "", isTimedOut: false }),
      actor: { workspaceId: workspace.id, userId: null, trigger: { kind: "homeAgent", conversationId: "conversation-1" }, runId: null },
    } as const;

    const saved = await saveMemory.execute({ ...execution, target: "people/ada", arguments: { markdown: "Ada prefers short PR descriptions.", quote: "keep it short" } });
    const found = await searchMemory.execute({ ...execution, target: "", arguments: { query: "short pr" } });
    const note = await readFile(join(folder.path, workspace.id, "memory/people/ada.md"), "utf8");

    expect(saved).toMatch(/^Saved memory note people\/ada/u);
    expect(found).toBe("memory/people/ada.md: Ada prefers short PR descriptions.");
    expect(note).toContain('sources:\n  - kind: "home"\n    id: "conversation-1"\n    quote: "keep it short"');
  });
});

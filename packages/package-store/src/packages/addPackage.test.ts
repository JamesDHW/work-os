import { mkdir, mkdtemp, readFile, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createWorkspacePackages } from "../createWorkspacePackages.ts";
import { runGit } from "../git/runGit.ts";

const bundledDirectory = new URL("../../../../bundled", import.meta.url).pathname;
const workspace = { id: toWorkspaceId("workspace-1"), name: "Ada's workspace", kind: "personal", createdAt: "2026-10-25T10:00:00.000Z" } as const;
const folder = { path: "" };

const createPackages = () =>
  createWorkspacePackages({
    workspacesDirectory: join(folder.path, "workspaces"),
    bundledDirectory,
    installedDirectory: join(folder.path, "packages"),
    chooseDefaultModel: async () => "faux/scripted",
  });

const writePackage = async (directory: string, name: string): Promise<void> => {
  await mkdir(join(directory, "skills", "tone"), { recursive: true });
  await mkdir(join(directory, "standards", "broken"), { recursive: true });
  await writeFile(join(directory, "workos.yaml"), `name: ${name}\n`);
  await writeFile(join(directory, "skills", "tone", "SKILL.md"), "---\nname: tone\ndescription: How we sound\n---\nPlain words.\n");
  await writeFile(join(directory, "standards", "broken", "STANDARD.md"), "no frontmatter here\n");
};

beforeEach(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-add-package-"));
});

afterEach(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("addPackage", () => {
  it("links a folder, extends it from the workspace and reports the files that do not parse", async () => {
    const packages = createPackages();
    await packages.ensurePackage(workspace);
    await writePackage(join(folder.path, "writing"), "writing");

    const added = await packages.addPackage(workspace.id, { kind: "path", path: join(folder.path, "writing") });

    expect(added).toMatchObject({ name: "writing", origin: "installed", entryCounts: { skills: 1, standards: 0 }, manifest: "name: writing\n" });
    expect(added instanceof WorkOsError ? [] : added.problems).toHaveLength(1);
    const manifest = await readFile(join(folder.path, "workspaces", workspace.id, "workos.yaml"), "utf8");
    expect(manifest).toContain("- writing");
    const skills = await packages.listSkills(workspace.id);
    expect(skills instanceof WorkOsError ? [] : skills.map((skill) => skill.name)).toContain("tone");
    const chain = await packages.listPackages(workspace.id);
    expect(chain instanceof WorkOsError ? [] : chain.map((summary) => [summary.name, summary.origin])).toEqual([
      ["home", "bundled"],
      ["base", "bundled"],
      ["calendar", "bundled"],
      ["email", "bundled"],
      ["github", "bundled"],
      ["slack", "bundled"],
      ["writing", "installed"],
      ["Ada's workspace", "workspace"],
    ]);
  });

  it("clones a Git URL and refuses a second package of the same name", async () => {
    const packages = createPackages();
    await packages.ensurePackage(workspace);
    const repository = join(folder.path, "repository");
    await writePackage(repository, "voice");
    await runGit(repository, ["init", "--quiet", "--initial-branch=main"]);
    await runGit(repository, ["add", "--all"]);
    await runGit(repository, ["commit", "--quiet", "--message", "Add voice"]);

    const added = await packages.addPackage(workspace.id, { kind: "git", url: `file://${repository}` });
    const again = await packages.addPackage(workspace.id, { kind: "path", path: repository });

    expect(added).toMatchObject({ name: "voice", origin: "installed", directory: join(folder.path, "packages", "voice") });
    expect(again).toBeInstanceOf(WorkOsError);
  });

  it("pulls a cloned plugin, refuses to pull a linked one, and removes a plugin from extends", async () => {
    const packages = createPackages();
    await packages.ensurePackage(workspace);
    const repository = join(folder.path, "repository");
    await writePackage(repository, "voice");
    await runGit(repository, ["init", "--quiet", "--initial-branch=main"]);
    await runGit(repository, ["add", "--all"]);
    await runGit(repository, ["commit", "--quiet", "--message", "Add voice"]);
    await packages.addPackage(workspace.id, { kind: "git", url: `file://${repository}` });
    await writePackage(join(folder.path, "writing"), "writing");
    await packages.addPackage(workspace.id, { kind: "path", path: join(folder.path, "writing") });
    await mkdir(join(repository, "skills", "pace"), { recursive: true });
    await writeFile(join(repository, "skills", "pace", "SKILL.md"), "---\nname: pace\ndescription: How fast\n---\nSteady.\n");
    await runGit(repository, ["add", "--all"]);
    await runGit(repository, ["commit", "--quiet", "--message", "Add pace"]);

    expect(await packages.updatePackage("voice")).toMatchObject({ name: "voice", isLinked: false, entryCounts: { skills: 2 } });
    expect(await packages.updatePackage("writing")).toBeInstanceOf(WorkOsError);
    expect(await packages.removePackage(workspace.id, "voice")).toBeUndefined();
    expect(await packages.removePackage(workspace.id, "voice")).toBeInstanceOf(WorkOsError);
    const manifest = await readFile(join(folder.path, "workspaces", workspace.id, "workos.yaml"), "utf8");
    expect(manifest).not.toContain("- voice");
    expect(manifest).toContain("- writing");
  });

  it("refuses a URL git would read as an option, and a relative folder", async () => {
    const packages = createPackages();
    await packages.ensurePackage(workspace);

    expect(await packages.addPackage(workspace.id, { kind: "git", url: "--upload-pack=touch /tmp/x" })).toBeInstanceOf(WorkOsError);
    expect(await packages.addPackage(workspace.id, { kind: "path", path: "writing" })).toBeInstanceOf(WorkOsError);
  });
});

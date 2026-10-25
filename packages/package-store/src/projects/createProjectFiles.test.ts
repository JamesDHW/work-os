import { cp, mkdtemp, rm } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { toConnectionId, toEnvironmentId, toProjectId, toRunnerId, toStandardId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ProjectFile } from "@work-os/domain/projects/ProjectFile";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { readTextFile } from "../files/readTextFile.ts";
import { runGit } from "../git/runGit.ts";
import { createProjectFiles } from "./createProjectFiles.ts";
import { createProjectKnowledge } from "./createProjectKnowledge.ts";

const workspaceId = toWorkspaceId("workspace-1");
const projectId = toProjectId("30a825aa-68c0-4143-8cc5-4d71554ce7bb");
const fixture = new URL("../../fixtures/phase-2-workspace", import.meta.url).pathname;
const folder = { path: "" };

const projectFile: ProjectFile = {
  id: projectId,
  name: "Demo",
  machine: toRunnerId("runner-1"),
  folder: "/Users/ada/demo",
  environmentId: toEnvironmentId("default"),
  connections: { github: toConnectionId("connection-1") },
  routing: { "github.repository": "ada/demo" },
  standards: [],
  summary: { markdown: "", sources: [], savedAt: null },
};

const copyFixture = async (): Promise<string> => {
  const directory = join(folder.path, workspaceId);
  await cp(fixture, directory, { recursive: true });
  await runGit(directory, ["init", "--quiet", "--initial-branch=main"]);
  await runGit(directory, ["add", "--all"]);
  await runGit(directory, ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "--quiet", "--message", "Phase 2"]);
  return directory;
};

beforeEach(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-project-files-"));
});

afterEach(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("createProjectFiles", () => {
  it("moves a phase 2 project into PROJECT.md once, keeping its summary and provenance (D74)", async () => {
    const directory = await copyFixture();
    const files = createProjectFiles({ workspacesDirectory: folder.path, onPackageChanged: () => undefined });

    expect(await files.adoptProjectFile(workspaceId, projectFile)).toBe(true);
    expect(await files.adoptProjectFile(workspaceId, projectFile)).toBe(false);

    const read = await files.readProjectFile(workspaceId, projectId);
    expect(read).toMatchObject({ name: "Demo", routing: { "github.repository": "ada/demo" }, connections: { github: "connection-1" } });
    if (read === null) return expect.unreachable("PROJECT.md was not written");
    if (read instanceof WorkOsError) return expect.unreachable(read.message);
    expect(read.summary).toEqual({
      markdown: "Demo is a small project: a README and the files runs write, such as hello.txt.",
      sources: [{ kind: "run", id: "fe71f058-02f7-4c10-a7c6-5bbb8583697c", quote: "Wrote hello.txt" }],
      savedAt: "2026-10-25T09:17:10.540Z",
    });
    expect(await readTextFile(join(directory, "projects", projectId, "summary.md"))).toBeInstanceOf(WorkOsError);
  });

  it("refuses edited text that does not validate, and keeps the summary when the next run updates it", async () => {
    await copyFixture();
    const files = createProjectFiles({ workspacesDirectory: folder.path, onPackageChanged: () => undefined });
    await files.adoptProjectFile(workspaceId, projectFile);
    const knowledge = createProjectKnowledge({ workspacesDirectory: folder.path, onPackageChanged: () => undefined });

    const text = await files.readProjectFileText(workspaceId, projectId);
    if (text instanceof WorkOsError) return expect.unreachable(text.message);
    const bound = text.replace("standards: []", "standards:\n  - id: code-change\n    checks: [pnpm test]");
    expect(await files.saveProjectFileText(workspaceId, projectId, bound)).toMatchObject({ standards: [{ standardId: toStandardId("code-change"), checks: [{ command: "pnpm test" }] }] });
    expect(await files.saveProjectFileText(workspaceId, projectId, text.replace("folder:", "foldr:"))).toBeInstanceOf(WorkOsError);

    await knowledge.saveProjectSummary({ workspaceId, projectId, markdown: "Now with tests.", source: { kind: "run", id: "run-2", quote: "" }, savedAt: "2026-10-26T08:00:00.000Z" });
    const read = await files.readProjectFile(workspaceId, projectId);
    expect(read).toMatchObject({ standards: [{ standardId: "code-change" }], summary: { markdown: "Now with tests.", savedAt: "2026-10-26T08:00:00.000Z" } });
  });
});

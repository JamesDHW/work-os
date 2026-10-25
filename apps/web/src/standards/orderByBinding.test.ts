import { describe, expect, it } from "vitest";

import type { Project, Standard } from "#web/api/apiTypes.ts";
import { orderByBinding } from "./orderByBinding.ts";

const standard = (id: string): Standard => ({
  id,
  describes: id,
  consumer: "",
  agentId: "default",
  skills: [],
  capabilities: [],
  egress: [],
  checks: [],
  review: "required",
  autonomy: "supervised",
  criteria: "",
  method: "",
});

const binding = (standardId: string): Project["standards"][number] => ({ standardId, checks: null, egress: [], environmentId: null, criteria: null });

const project: Project = {
  id: "project-1",
  workspaceId: "workspace-1",
  name: "Demo",
  location: { runnerId: "runner-1", path: "/demo" },
  environmentId: "default",
  connectionIds: [],
  settings: {},
  standards: [binding("write-release-notes"), binding("code-change")],
  createdAt: "2026-10-25T10:00:00.000Z",
};

describe("orderByBinding", () => {
  it("puts the project's bound standards first in binding order", () => {
    const ordered = orderByBinding([standard("code-change"), standard("task"), standard("write-release-notes")], project);

    expect(ordered.bound.map((entry) => entry.id)).toEqual(["write-release-notes", "code-change"]);
    expect(ordered.others.map((entry) => entry.id)).toEqual(["task"]);
  });
});

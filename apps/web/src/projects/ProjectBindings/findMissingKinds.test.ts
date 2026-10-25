import { describe, expect, it } from "vitest";

import type { Capability, Connection, Standard } from "#web/api/apiTypes.ts";
import { findMissingKinds } from "./findMissingKinds.ts";

const capability = (id: string, connectionKind: string): Capability => ({ id, connectionKind, description: "", effect: "read", executionSite: "server", editableFields: [] });

const standard: Standard = {
  id: "review-pull-request",
  describes: "",
  consumer: "",
  agentId: "default",
  skills: [],
  capabilities: ["github.pr.read", "slack.message.send", "workos.memory.read"],
  egress: [],
  checks: [],
  review: "required",
  autonomy: "supervised",
  criteria: "",
  method: "",
};

describe("findMissingKinds", () => {
  it("names the kinds the standard needs that no connection covers", () => {
    const capabilities = [capability("github.pr.read", "github"), capability("slack.message.send", "slack"), capability("workos.memory.read", "")];
    const connections: readonly Connection[] = [{ id: "c1", kind: "github", label: "Work", createdAt: "2026-10-25T10:00:00.000Z" }];

    expect(findMissingKinds(standard, capabilities, connections)).toEqual(["slack"]);
  });
});

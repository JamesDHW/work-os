import { describe, expect, it } from "vitest";

import type { EnvironmentDefinition } from "../environments/EnvironmentDefinition.ts";
import { toAgentId, toEnvironmentId, toStandardId } from "../identifiers/Identifiers.ts";
import type { Standard } from "../standards/Standard.ts";
import { resolveRunSettings } from "./resolveRunSettings.ts";

const standard: Standard = {
  id: toStandardId("code-change"),
  describes: "A change on a branch",
  consumer: "Reviewers",
  agentId: toAgentId("default"),
  skills: [],
  capabilities: [],
  egress: ["github.com"],
  checks: [{ name: "Tests", command: "discover-tests" }],
  review: "required",
  autonomy: "supervised",
  criteria: "- Small diffs.",
  method: "1. Branch.",
};

const environment: EnvironmentDefinition = { id: toEnvironmentId("default"), devcontainer: {}, egress: ["registry.npmjs.org", "github.com"], secretFiles: [], inspectTls: false, groups: {}, tests: [] };
const hostGroups = { "node-registries": ["registry.npmjs.org", "registry.yarnpkg.com"] };

describe("resolveRunSettings", () => {
  it("runs an unbound standard as written", () => {
    const settings = resolveRunSettings({ standard, environment, binding: null, hostGroups });

    expect(settings.checks).toEqual(standard.checks);
    expect(settings.criteria).toBe("- Small diffs.");
    expect(settings.egress).toEqual(["github.com", "registry.npmjs.org"]);
    expect(settings.resolution).toMatchObject({ isBound: false, checks: "standard", environment: "project", egress: { "github.com": "environment" } });
  });

  it("replaces the checks, adds egress and criteria, and says where each came from", () => {
    const binding = {
      standardId: standard.id,
      checks: [{ name: "pnpm test", command: "pnpm test" }],
      egress: ["group:node-registries"],
      environmentId: toEnvironmentId("node-24"),
      criteria: "- Update the changelog.",
    };

    const settings = resolveRunSettings({ standard, environment, binding, hostGroups });

    expect(settings.checks).toEqual([{ name: "pnpm test", command: "pnpm test" }]);
    expect(settings.criteria).toBe("- Small diffs.\n\nIn this project:\n- Update the changelog.");
    expect(settings.egress).toEqual(["github.com", "registry.npmjs.org", "registry.yarnpkg.com"]);
    expect(settings.resolution).toEqual({
      isBound: true,
      checks: "binding",
      environment: "binding",
      criteria: "standardAndBinding",
      egress: { "github.com": "environment", "registry.npmjs.org": "environment", "group:node-registries": "binding" },
      unknownGroups: [],
    });
  });
});

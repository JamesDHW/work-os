import { describe, expect, it } from "vitest";

import { evaluateTests, expandEntry } from "./networkPolicy.ts";

const groups = { "node-registries": ["registry.npmjs.org"], "git-hosts": ["github.com", "*.githubusercontent.com"] };

describe("networkPolicy", () => {
  it("expands a group entry and leaves a host as it is", () => {
    expect(expandEntry("group:node-registries", groups)).toEqual(["registry.npmjs.org"]);
    expect(expandEntry("example.com", groups)).toEqual(["example.com"]);
    expect(expandEntry("group:missing", groups)).toEqual([]);
  });

  it("evaluates tests against the expanded entries, wildcards included", () => {
    const results = evaluateTests(
      [
        { host: "raw.githubusercontent.com", expect: "allow" },
        { host: "registry.npmjs.org", expect: "block" },
      ],
      ["group:git-hosts", "group:node-registries"],
      groups,
    );

    expect(results.map((result) => [result.actual, result.isPassing])).toEqual([
      ["allow", true],
      ["allow", false],
    ]);
  });
});

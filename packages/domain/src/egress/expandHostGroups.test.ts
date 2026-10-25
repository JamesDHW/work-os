import { describe, expect, it } from "vitest";

import { evaluatePolicyTests } from "./evaluatePolicyTests.ts";
import { expandHostGroups } from "./expandHostGroups.ts";

const groups = { "node-registries": ["registry.npmjs.org", "registry.yarnpkg.com"], "git-hosts": ["github.com", "*.githubusercontent.com"] };

describe("expandHostGroups", () => {
  it("replaces groups with their hosts and names the groups that do not exist", () => {
    expect(expandHostGroups(["group:node-registries", "example.com", "group:missing", "registry.npmjs.org"], groups)).toEqual({
      hosts: ["example.com", "registry.npmjs.org", "registry.yarnpkg.com"],
      unknownGroups: ["group:missing"],
    });
  });
});

describe("evaluatePolicyTests", () => {
  it("passes a test whose host is allowed or blocked as expected, wildcards included", () => {
    const { hosts } = expandHostGroups(["group:git-hosts"], groups);

    expect(evaluatePolicyTests([{ host: "raw.githubusercontent.com", expect: "allow" }, { host: "pypi.org", expect: "allow" }, { host: "evil.example", expect: "block" }], hosts)).toEqual([
      { host: "raw.githubusercontent.com", expect: "allow", actual: "allow", isPassing: true },
      { host: "pypi.org", expect: "allow", actual: "block", isPassing: false },
      { host: "evil.example", expect: "block", actual: "block", isPassing: true },
    ]);
  });
});

import { describe, expect, it } from "vitest";

import { describeNetworkRules } from "./checkNetworkRules.ts";

describe("describeNetworkRules", () => {
  it("skips an environment with no tests and no unknown groups", () => {
    expect(describeNetworkRules({ id: "default", unknownGroups: [], testResults: [] })).toBeUndefined();
  });

  it("passes when every test passes", () => {
    const check = describeNetworkRules({ id: "node", unknownGroups: [], testResults: [{ host: "registry.npmjs.org", expect: "allow", isPassing: true }] });
    expect(check).toEqual({ name: "Network rules node", status: "ok", detail: "1 policy tests pass" });
  });

  it("fails on a failing test or a group no package defines", () => {
    const failing = describeNetworkRules({ id: "node", unknownGroups: [], testResults: [{ host: "pypi.org", expect: "block", isPassing: false }] });
    expect(failing).toEqual({ name: "Network rules node", status: "fail", detail: "pypi.org must be blocked" });
    expect(describeNetworkRules({ id: "node", unknownGroups: ["rust"], testResults: [] })?.status).toBe("fail");
  });
});

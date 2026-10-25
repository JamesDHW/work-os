import { describe, expect, it } from "vitest";

import { parseDevcontainer, readEgress, readInspectTls, withWorkOs } from "./devcontainerJson.ts";

describe("devcontainerJson", () => {
  it("reads the egress list and HTTPS inspection from customizations.workos", () => {
    const devcontainer = parseDevcontainer('{"image":"node:24","customizations":{"workos":{"egress":["a.com",3],"inspectTls":true}}}');

    expect(devcontainer === null ? [] : readEgress(devcontainer)).toEqual(["a.com"]);
    expect(devcontainer === null ? false : readInspectTls(devcontainer)).toBe(true);
  });

  it("refuses text that is not a JSON object", () => {
    expect(parseDevcontainer("[1]")).toBeNull();
    expect(parseDevcontainer("{")).toBeNull();
  });

  it("replaces workos fields and keeps the rest", () => {
    const devcontainer = { image: "node:24", customizations: { vscode: { extensions: [] }, workos: { egress: ["a.com"] } } };

    expect(withWorkOs(devcontainer, { inspectTls: true })).toEqual({ image: "node:24", customizations: { vscode: { extensions: [] }, workos: { egress: ["a.com"], inspectTls: true } } });
  });
});

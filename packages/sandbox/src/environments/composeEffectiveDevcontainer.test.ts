import { describe, expect, it } from "vitest";

import { composeEffectiveDevcontainer } from "./composeEffectiveDevcontainer.ts";

describe("composeEffectiveDevcontainer", () => {
  it("mounts the project folder and routes the network through the egress gateway", () => {
    const effective = composeEffectiveDevcontainer({
      devcontainer: { image: "node:24", runArgs: ["--network=host", "--cpus=2"], containerEnv: { CI: "1" } },
      projectPath: "/Users/ada/app",
      runId: "run-1",
      workspaceId: "workspace-1",
      caCertificatePath: null,
    });

    expect(effective).toMatchObject({
      image: "node:24",
      workspaceMount: "source=/Users/ada/app,target=/workspace,type=bind",
      workspaceFolder: "/workspace",
      runArgs: ["--cpus=2", "--network=work-os-egress", "--label=work-os.run=run-1", "--label=work-os.workspace=workspace-1"],
      containerEnv: { CI: "1", HTTPS_PROXY: "http://work-os-egress-gateway:3128" },
    });
    expect(effective).not.toHaveProperty("mounts");
  });

  it("mounts the gateway's certificate and points Node at it when the gateway inspects HTTPS", () => {
    const effective = composeEffectiveDevcontainer({
      devcontainer: { image: "node:24", mounts: ["source=/cache,target=/cache,type=bind"] },
      projectPath: "/Users/ada/app",
      runId: "run-1",
      workspaceId: null,
      caCertificatePath: "/runs/run-1/egress-ca.pem",
    });

    expect(effective).toMatchObject({
      mounts: ["source=/cache,target=/cache,type=bind", "source=/runs/run-1/egress-ca.pem,target=/etc/work-os/egress-ca.pem,type=bind,readonly"],
      containerEnv: { NODE_EXTRA_CA_CERTS: "/etc/work-os/egress-ca.pem" },
    });
  });
});

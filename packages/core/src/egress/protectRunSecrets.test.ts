import { describe, expect, it } from "vitest";

import { toCapabilityId, toConnectionId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";

import { startedRun } from "../triggers/triggerFixtures.test.ts";
import { createProtectRunSecrets } from "./protectRunSecrets.ts";

const connection = (kind: string, sealedSecret: string) => ({ id: toConnectionId(kind), workspaceId: toWorkspaceId("workspace-1"), kind, label: kind, createdAt: "", sealedSecret });

const capability = (id: string, connectionKind: string) => ({
  id: toCapabilityId(id),
  connectionKind,
  description: "",
  effect: "read" as const,
  executionSite: "server" as const,
  editableFields: [],
});

describe("protectRunSecrets", () => {
  it("hashes the secrets of the connections the run's capabilities use, with a fresh salt, and none of the others", async () => {
    const protectRunSecrets = createProtectRunSecrets({
      capabilityRegistry: { listCapabilities: async () => [capability("github.pr.read", "github"), capability("slack.message.send", "slack")] },
      connectionStore: {
        listConnections: async () => [connection("github", "ghp_0123456789abcdefABCDEF"), connection("slack", '{"botToken":"xoxb-0123456789-abcdef","userToken":"short"}')],
      },
      secretVault: { openSecret: async (sealed) => sealed },
      randomSource: { createToken: () => "salt", hashToken: (value) => `hash(${value})` },
    });

    const protection = await protectRunSecrets({ ...startedRun, spec: { ...startedRun.spec, capabilities: [toCapabilityId("github.pr.read")] } });

    expect(protection).toMatchObject({ salt: "salt", secrets: [{ hash: "hash(salt:ghp_0123456789abcdefABCDEF)", origin: "connection:github" }], inspectTls: false });
  });
});

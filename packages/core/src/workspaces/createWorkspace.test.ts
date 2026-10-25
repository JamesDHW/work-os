import { describe, expect, it } from "vitest";

import { toUserId, toWorkspaceId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelTier } from "@work-os/domain/models/ModelTier";

import { createCreateWorkspace } from "./createWorkspace.ts";

describe("createWorkspace", () => {
  it("creates the workspace and its package, and copies the model tiers of the one it came from (D76)", async () => {
    const saved: string[] = [];
    const createWorkspace = createCreateWorkspace({
      workspaceStore: { createWorkspace: async (workspace) => workspace },
      workspacePackages: {
        ensurePackage: async () => "revision-1",
        readModelAliases: async () => ({ default: "anthropic/claude-opus", fast: "anthropic/claude-haiku", writer: "x/y" }),
        saveDefaultModel: async (_workspaceId: WorkspaceId, model: string) => void saved.push(`default=${model}`),
        saveModelTier: async (_workspaceId: WorkspaceId, tier: ModelTier, model: string) => void saved.push(`${tier}=${model}`),
      },
      randomSource: { createId: () => "workspace-2" },
      clock: { now: () => "2026-10-25T10:00:00.000Z" },
    });

    const created = await createWorkspace({ userId: toUserId("user-1"), name: "Client work", fromWorkspaceId: toWorkspaceId("workspace-1") });

    expect(created).toEqual({ id: "workspace-2", name: "Client work", kind: "personal", createdAt: "2026-10-25T10:00:00.000Z" });
    expect(saved).toEqual(["default=anthropic/claude-opus", "fast=anthropic/claude-haiku"]);
  });
});

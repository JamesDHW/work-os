import { toWorkspaceId, type UserId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Workspace } from "@work-os/domain/workspaces/Workspace";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { WorkspaceStore } from "./WorkspaceStore.ts";

export type CreateWorkspaceInput = {
  readonly userId: UserId;
  readonly name: string;
  /** The workspace the person created it from: its model tiers are copied (D76). */
  readonly fromWorkspaceId: WorkspaceId | null;
};

type CreateWorkspaceDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "createWorkspace">;
  readonly workspacePackages: Pick<WorkspacePackages, "ensurePackage" | "readModelAliases" | "saveDefaultModel" | "saveModelTier">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
};

export type CreateWorkspace = (input: CreateWorkspaceInput) => Promise<Workspace | WorkOsError>;

/**
 * D76: a workspace with its own package, memory, connections and triggers (D22); its Home conversation starts with its
 * first message. Model providers are the server's, so only the tiers are copied.
 */
export const createCreateWorkspace = (dependencies: CreateWorkspaceDependencies): CreateWorkspace => {
  return async (input) => {
    const workspace: Workspace = { id: toWorkspaceId(dependencies.randomSource.createId()), name: input.name, kind: "personal", createdAt: dependencies.clock.now() };
    const created = await dependencies.workspaceStore.createWorkspace(workspace, input.userId);
    if (created instanceof WorkOsError) return created;

    const revision = await dependencies.workspacePackages.ensurePackage(created);
    if (revision instanceof WorkOsError) return revision;

    const copied = await copyModelTiers(dependencies, input.fromWorkspaceId, created.id);
    if (copied instanceof WorkOsError) return copied;
    return created;
  };
};

const copyModelTiers = async (dependencies: CreateWorkspaceDependencies, fromWorkspaceId: WorkspaceId | null, newWorkspaceId: WorkspaceId): Promise<WorkOsError | undefined> => {
  if (fromWorkspaceId === null) return undefined;

  const aliases = await dependencies.workspacePackages.readModelAliases(fromWorkspaceId);
  if (aliases instanceof WorkOsError) return aliases;

  for (const [alias, model] of Object.entries(aliases)) {
    const saved = await saveAlias(dependencies, newWorkspaceId, alias, model);
    if (saved instanceof WorkOsError) return saved;
  }
  return undefined;
};

const saveAlias = async (dependencies: CreateWorkspaceDependencies, workspaceId: WorkspaceId, alias: string, model: string): Promise<WorkOsError | undefined> => {
  switch (alias) {
    case "default":
      return dependencies.workspacePackages.saveDefaultModel(workspaceId, model);
    case "fast":
    case "capable":
      return dependencies.workspacePackages.saveModelTier(workspaceId, alias, model);
    default:
      return undefined;
  }
};

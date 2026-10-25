import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { WorkspaceStore } from "./WorkspaceStore.ts";

type RenameWorkspaceDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "renameWorkspace">;
  readonly workspacePackages: Pick<WorkspacePackages, "renamePackage">;
};

export type RenameWorkspace = (workspaceId: WorkspaceId, name: string) => Promise<WorkOsError | undefined>;

export const createRenameWorkspace = (dependencies: RenameWorkspaceDependencies): RenameWorkspace => {
  return async (workspaceId, name) => {
    const renamed = await dependencies.workspaceStore.renameWorkspace(workspaceId, name);
    if (renamed instanceof WorkOsError) return renamed;

    return dependencies.workspacePackages.renamePackage(workspaceId, name);
  };
};

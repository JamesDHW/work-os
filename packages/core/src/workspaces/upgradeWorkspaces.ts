import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { Logger } from "../system/Logger.ts";
import type { WorkspaceStore } from "./WorkspaceStore.ts";

type UpgradeWorkspacesDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "listWorkspaceIds">;
  readonly workspacePackages: Pick<WorkspacePackages, "upgradePackage">;
  readonly logger: Logger;
};

export type UpgradeWorkspaces = () => Promise<WorkOsError | undefined>;

/** Runs on every start, before the server listens: each workspace package is brought up to date (D71, D74). */
export const createUpgradeWorkspaces = (dependencies: UpgradeWorkspacesDependencies): UpgradeWorkspaces => {
  return async () => {
    const workspaceIds = await dependencies.workspaceStore.listWorkspaceIds();
    if (workspaceIds instanceof WorkOsError) return workspaceIds;

    for (const workspaceId of workspaceIds) {
      const changes = await dependencies.workspacePackages.upgradePackage(workspaceId);
      if (changes instanceof WorkOsError) {
        dependencies.logger.warn("Could not upgrade a workspace package.", { workspaceId, message: changes.message });
      }
      for (const change of changes instanceof WorkOsError ? [] : changes) {
        dependencies.logger.info("Upgraded a workspace package.", { workspaceId, change });
      }
    }
    return undefined;
  };
};

import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { AdoptProjectFiles } from "../projects/adoptProjectFiles.ts";
import type { Logger } from "../system/Logger.ts";
import type { WorkspaceStore } from "./WorkspaceStore.ts";

type UpgradeWorkspacesDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "listWorkspaceIds">;
  readonly workspacePackages: Pick<WorkspacePackages, "upgradePackage">;
  readonly adoptProjectFiles: AdoptProjectFiles;
  readonly logger: Logger;
};

export type UpgradeWorkspaces = () => Promise<WorkOsError | undefined>;

/** Runs on every start, before the server listens: each workspace package is brought up to date (D71, D74). */
export const createUpgradeWorkspaces = (dependencies: UpgradeWorkspacesDependencies): UpgradeWorkspaces => {
  return async () => {
    const workspaceIds = await dependencies.workspaceStore.listWorkspaceIds();
    if (workspaceIds instanceof WorkOsError) return workspaceIds;

    for (const workspaceId of workspaceIds) {
      report(dependencies.logger, workspaceId, await dependencies.workspacePackages.upgradePackage(workspaceId));
      report(dependencies.logger, workspaceId, await dependencies.adoptProjectFiles(workspaceId));
    }
    return undefined;
  };
};

// A step that fails is logged and the server still starts: the workspace keeps working in its older shape.
const report = (logger: Logger, workspaceId: string, changes: readonly string[] | WorkOsError): void => {
  if (changes instanceof WorkOsError) {
    logger.warn("Could not upgrade a workspace package.", { workspaceId, message: changes.message });
    return;
  }
  for (const change of changes) {
    logger.info("Upgraded a workspace package.", { workspaceId, change });
  }
};

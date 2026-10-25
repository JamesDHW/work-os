import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { rewriteExtends } from "../manifest/rewriteExtends.ts";

type RemovePackageOptions = {
  readonly workspaceDirectory: (workspaceId: WorkspaceId) => string;
};

/** Takes a plugin out of the workspace's chain (D71). Its folder stays: other workspaces on the server may extend it. */
export const createRemovePackage = (options: RemovePackageOptions) => {
  return async (workspaceId: WorkspaceId, name: string): Promise<WorkOsError | undefined> => {
    const changed = await rewriteExtends({
      workspaceDirectory: options.workspaceDirectory(workspaceId),
      change: (names) => names.filter((extended) => extended !== name),
      message: `Stop extending the ${name} package`,
    });
    if (changed instanceof WorkOsError) return changed;
    if (!changed) return new NotFoundError(`This workspace does not extend a package named ${name}.`);

    return undefined;
  };
};

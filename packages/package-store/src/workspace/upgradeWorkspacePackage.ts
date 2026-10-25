import { WorkOsError } from "@work-os/shared/WorkOsError";

import { dropBuiltInExtends } from "./dropBuiltInExtends.ts";

type UpgradeInput = {
  readonly workspaceDirectory: string;
  readonly bundledDirectory: string;
};

/** Each step is idempotent: it changes only what an earlier version wrote, so running it on every start is harmless. */
export const upgradeWorkspacePackage = async (input: UpgradeInput): Promise<readonly string[] | WorkOsError> => {
  const dropped = await dropBuiltInExtends(input);
  if (dropped instanceof WorkOsError) return dropped;

  return dropped ? ["Dropped built-in packages from extends (D71)."] : [];
};

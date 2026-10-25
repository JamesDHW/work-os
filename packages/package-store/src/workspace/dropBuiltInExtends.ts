import type { WorkOsError } from "@work-os/shared/WorkOsError";

import { listBuiltInPackages } from "../manifest/listBuiltInPackages.ts";
import { rewriteExtends } from "../manifest/rewriteExtends.ts";

type DropBuiltInExtendsInput = {
  readonly workspaceDirectory: string;
  readonly bundledDirectory: string;
};

/** D71: `extends` names plugins only. Bundled names are dropped on start (anything else is kept); true when the file changed. */
export const dropBuiltInExtends = async (input: DropBuiltInExtendsInput): Promise<boolean | WorkOsError> => {
  const builtIns = await listBuiltInPackages(input.bundledDirectory);
  const changed = await rewriteExtends({
    workspaceDirectory: input.workspaceDirectory,
    change: (names) => names.filter((name) => !builtIns.includes(name)),
    message: "Drop built-in packages from extends (D71)",
  });
  return changed;
};

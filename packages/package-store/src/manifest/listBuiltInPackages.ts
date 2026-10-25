import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { access } from "fs/promises";
import { join } from "path";

import { BUILT_IN_ORDER, MANIFEST_FILE } from "../files/files.constants.ts";
import { listFolderNames } from "../files/listFolderNames.ts";

/** The bundled packages, in chain order: the ones in BUILT_IN_ORDER first, then the rest by name (D71). */
export const listBuiltInPackages = async (bundledDirectory: string): Promise<readonly string[]> => {
  const names = await listFolderNames(bundledDirectory);
  const present = await Promise.all(names.map(async (name) => ({ name, hasManifest: await hasManifest(join(bundledDirectory, name)) })));
  const packageNames = present.filter((entry) => entry.hasManifest).map((entry) => entry.name);
  return packageNames.toSorted(compareBuiltIns);
};

const hasManifest = async (directory: string): Promise<boolean> => !((await tryCatchAsync(() => access(join(directory, MANIFEST_FILE)))) instanceof WorkOsError);

const compareBuiltIns = (first: string, second: string): number => {
  const rankOrder = rankOf(first) - rankOf(second);
  if (rankOrder !== 0) return rankOrder;

  return first.localeCompare(second);
};

const rankOf = (name: string): number => {
  const rank = BUILT_IN_ORDER.indexOf(name);
  return rank === -1 ? BUILT_IN_ORDER.length : rank;
};

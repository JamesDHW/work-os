import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { readdir } from "fs/promises";
import { join, relative } from "path";

/** Every file under `folder`, as paths relative to `root`, sorted. A missing folder has none. */
export const listFilePaths = async (root: string, folder: string): Promise<readonly string[]> => {
  const entries = await tryCatchAsync(() => readdir(join(root, folder), { withFileTypes: true, recursive: true }));
  if (entries instanceof WorkOsError) return [];

  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))
    .toSorted();
};

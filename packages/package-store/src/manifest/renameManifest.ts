import { tryCatch, tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { readFile, writeFile } from "fs/promises";
import { join } from "path";
import { parseDocument } from "yaml";

import { MANIFEST_FILE } from "../files/files.constants.ts";
import { commitAll } from "../git/commitAll.ts";

/** Sets `name` in workos.yaml, keeping the rest of the file as written, and commits. */
export const renameManifest = async (workspaceDirectory: string, name: string): Promise<WorkOsError | undefined> => {
  const path = join(workspaceDirectory, MANIFEST_FILE);
  const text = await tryCatchAsync(() => readFile(path, "utf8"));
  if (text instanceof WorkOsError) return text;

  const document = tryCatch(() => parseDocument(text));
  if (document instanceof WorkOsError) return document;
  document.set("name", name);
  const written = await tryCatchAsync(() => writeFile(path, document.toString()));
  if (written instanceof WorkOsError) return written;

  const committed = await commitAll(workspaceDirectory, `Rename the workspace to ${name}`);
  return committed instanceof WorkOsError ? committed : undefined;
};

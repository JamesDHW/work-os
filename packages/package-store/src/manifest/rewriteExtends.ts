import { tryCatch, tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { readFile, writeFile } from "fs/promises";
import { join } from "path";
import { parseDocument } from "yaml";

import { MANIFEST_FILE } from "../files/files.constants.ts";
import { commitAll } from "../git/commitAll.ts";

export type ExtendsChange = {
  readonly workspaceDirectory: string;
  readonly change: (names: readonly string[]) => readonly string[];
  readonly message: string;
};

/** Changes `extends` in the workspace's workos.yaml, keeping the rest of the file as written, and commits. false when nothing changed. */
export const rewriteExtends = async ({ workspaceDirectory, change, message }: ExtendsChange): Promise<boolean | WorkOsError> => {
  const path = join(workspaceDirectory, MANIFEST_FILE);
  const text = await tryCatchAsync(() => readFile(path, "utf8"));
  if (text instanceof WorkOsError) return text;

  const document = tryCatch(() => parseDocument(text));
  if (document instanceof WorkOsError) return document;
  const current = readNames(document.toJSON());
  const next = change(current);
  if (next.join("\n") === current.join("\n")) return false;

  document.set("extends", [...next]);
  const written = await tryCatchAsync(() => writeFile(path, document.toString()));
  if (written instanceof WorkOsError) return written;
  const committed = await commitAll(workspaceDirectory, message);
  return committed instanceof WorkOsError ? committed : true;
};

const readNames = (manifest: unknown): readonly string[] => {
  if (!isObject(manifest)) return [];

  const names: unknown = Reflect.get(manifest, "extends");
  return Array.isArray(names) ? names.filter((name): name is string => typeof name === "string") : [];
};

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

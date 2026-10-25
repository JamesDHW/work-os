import { extractFileSecrets } from "@work-os/domain/egress/extractFileSecrets";
import { matchesFileName } from "@work-os/domain/egress/matchesFileName";
import type { ProtectedSecret, SecretProtection } from "@work-os/domain/egress/SecretProtection";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { readdir, readFile, stat } from "fs/promises";
import { join, relative } from "path";

import { MANIFEST_SKIPPED_FOLDERS, SECRET_FILE_COUNT_LIMIT, SECRET_FILE_SIZE_LIMIT } from "../sandbox.constants.ts";
import { hashSecret } from "./hashSecret.ts";

const isOutsideSkippedFolders = (relativePath: string): boolean => !relativePath.split("/").some((segment) => MANIFEST_SKIPPED_FOLDERS.includes(segment));

const readSmallFile = async (path: string): Promise<string | null> => {
  const details = await tryCatchAsync(() => stat(path));
  if (details instanceof WorkOsError) return null;
  if (details.size > SECRET_FILE_SIZE_LIMIT) return null;

  const text = await tryCatchAsync(() => readFile(path, "utf8"));
  return text instanceof WorkOsError ? null : text;
};

/**
 * The project folder's own secrets as the gateway needs them (D67): values from files named like secrets (`.env*`,
 * `*.pem`, `id_*`, …, or the environment's list), hashed with the run's salt. Values are read here, on the machine
 * that already has them, and never sent anywhere; only hashes and file names go to the gateway.
 */
export const collectFolderSecrets = async (projectPath: string, protection: SecretProtection): Promise<readonly ProtectedSecret[]> => {
  const entries = await tryCatchAsync(() => readdir(projectPath, { recursive: true, withFileTypes: true }));
  if (entries instanceof WorkOsError) return [];

  const secretFiles = entries
    .filter((entry) => entry.isFile() && matchesFileName(entry.name, protection.secretFiles))
    .map((entry) => relative(projectPath, join(entry.parentPath, entry.name)))
    .filter(isOutsideSkippedFolders)
    .slice(0, SECRET_FILE_COUNT_LIMIT);
  const perFile = await Promise.all(
    secretFiles.map(async (relativePath) => {
      const text = await readSmallFile(join(projectPath, relativePath));
      const values = text === null ? [] : extractFileSecrets(text);
      return values.map((value) => ({ hash: hashSecret(protection.salt, value), origin: `./${relativePath}` }));
    }),
  );
  return perFile.flat();
};

import type { PackageVersion } from "@work-os/domain/packages/PackageSummary";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { readTextFile } from "../files/readTextFile.ts";
import { runGit } from "../git/runGit.ts";
import type { PackageSource } from "../manifest/PackageChain.ts";

const UNVERSIONED = "unversioned";

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

const readReleaseVersion = async (directory: string): Promise<string | null> => {
  const text = await readTextFile(join(directory, "package.json"));
  if (text instanceof WorkOsError) return null;
  const manifest = tryCatch((): unknown => JSON.parse(text));
  if (!isObject(manifest)) return null;
  const version: unknown = Reflect.get(manifest, "version");
  return typeof version === "string" ? version : null;
};

const readGitRevision = async (directory: string): Promise<string> => {
  const revision = await runGit(directory, ["rev-parse", "--short=10", "HEAD"]);
  if (revision instanceof WorkOsError) return UNVERSIONED;
  return revision;
};

/** A package's release version when its package.json has one, else the Git revision of its folder (for a bundled one, the work-os checkout's). */
export const readPackageVersion = async (source: PackageSource): Promise<PackageVersion> => {
  const [release, revision] = await Promise.all([readReleaseVersion(source.directory), readGitRevision(source.directory)]);
  const version = source.origin === "workspace" ? revision : (release ?? revision);
  return { name: source.name, origin: source.origin, version };
};

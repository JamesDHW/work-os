import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { access } from "fs/promises";
import { join } from "path";

import { IMPLICIT_PACKAGES, MANIFEST_FILE } from "../files/files.constants.ts";
import { isSafeEntryName } from "../files/isSafeEntryName.ts";
import type { PackageChain, PackageSource } from "./PackageChain.ts";
import { readPackageManifest } from "./readPackageManifest.ts";

export type PackageLocations = {
  readonly workspaceDirectory: string;
  readonly bundledDirectory: string;
  /** Packages the person added (§5.14); a name here wins over a bundled one. */
  readonly installedDirectory: string;
};

export const resolvePackageChain = async (locations: PackageLocations): Promise<PackageChain | WorkOsError> => {
  const manifest = await readPackageManifest(locations.workspaceDirectory);
  if (manifest instanceof WorkOsError) return manifest;

  const implicitNames = IMPLICIT_PACKAGES.filter((name) => !manifest.extends.includes(name));
  const extendedSources = await Promise.all([...implicitNames, ...manifest.extends].map((name) => extendedSource(locations, name)));
  const workspaceSource: PackageSource = { name: manifest.name, directory: locations.workspaceDirectory, origin: "workspace" };
  return { manifest, sources: [...extendedSources, workspaceSource] };
};

const extendedSource = async (locations: PackageLocations, name: string): Promise<PackageSource> => {
  const installed = await isInstalled(locations.installedDirectory, name);
  if (installed) return { name, directory: join(locations.installedDirectory, name), origin: "installed" };
  return { name, directory: join(locations.bundledDirectory, name), origin: "bundled" };
};

export const isInstalled = async (installedDirectory: string, name: string): Promise<boolean> => {
  if (!isSafeEntryName(name)) return false;
  const found = await tryCatchAsync(() => access(join(installedDirectory, name, MANIFEST_FILE)));
  return !(found instanceof WorkOsError);
};

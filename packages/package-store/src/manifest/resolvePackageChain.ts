import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { access } from "fs/promises";
import { join } from "path";

import { MANIFEST_FILE } from "../files/files.constants.ts";
import { isSafeEntryName } from "../files/isSafeEntryName.ts";
import { listBuiltInPackages } from "./listBuiltInPackages.ts";
import type { PackageChain, PackageSource } from "./PackageChain.ts";
import { readPackageManifest } from "./readPackageManifest.ts";

export type PackageLocations = {
  readonly workspaceDirectory: string;
  readonly bundledDirectory: string;
  /** Plugins the person added (§5.14), shared by the server's workspaces. */
  readonly installedDirectory: string;
};

// D71: built-ins first (every bundled package), then the plugins `extends` names, then the workspace's own package.
// A bundled name left in `extends` changes nothing.
export const resolvePackageChain = async (locations: PackageLocations): Promise<PackageChain | WorkOsError> => {
  const manifest = await readPackageManifest(locations.workspaceDirectory);
  if (manifest instanceof WorkOsError) return manifest;

  const builtIns = await listBuiltInPackages(locations.bundledDirectory);
  const builtInSources = builtIns.map((name): PackageSource => ({ name, directory: join(locations.bundledDirectory, name), origin: "bundled" }));
  const pluginSources = manifest.extends
    .filter((name) => !builtIns.includes(name))
    .map((name): PackageSource => ({ name, directory: join(locations.installedDirectory, name), origin: "installed" }));
  const workspaceSource: PackageSource = { name: manifest.name, directory: locations.workspaceDirectory, origin: "workspace" };
  return { manifest, sources: [...builtInSources, ...pluginSources, workspaceSource] };
};

export const isInstalled = async (installedDirectory: string, name: string): Promise<boolean> => {
  if (!isSafeEntryName(name)) return false;
  const found = await tryCatchAsync(() => access(join(installedDirectory, name, MANIFEST_FILE)));
  return !(found instanceof WorkOsError);
};

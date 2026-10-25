import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { IMPLICIT_PACKAGES } from "../files/files.constants.ts";
import type { PackageChain, PackageSource } from "./PackageChain.ts";
import { readPackageManifest } from "./readPackageManifest.ts";

export type PackageLocations = {
  readonly workspaceDirectory: string;
  readonly bundledDirectory: string;
};

export const resolvePackageChain = async (locations: PackageLocations): Promise<PackageChain | WorkOsError> => {
  const manifest = await readPackageManifest(locations.workspaceDirectory);
  if (manifest instanceof WorkOsError) return manifest;

  const implicitNames = IMPLICIT_PACKAGES.filter((name) => !manifest.extends.includes(name));
  const bundledSources = [...implicitNames, ...manifest.extends].map((name) => bundledSource(locations.bundledDirectory, name));
  const workspaceSource: PackageSource = { name: manifest.name, directory: locations.workspaceDirectory, isBundled: false };
  return { manifest, sources: [...bundledSources, workspaceSource] };
};

const bundledSource = (bundledDirectory: string, name: string): PackageSource => ({
  name,
  directory: join(bundledDirectory, name),
  isBundled: true,
});

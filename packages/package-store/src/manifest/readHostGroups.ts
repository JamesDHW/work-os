import type { HostGroups } from "@work-os/domain/egress/HostGroups";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { PackageChain } from "./PackageChain.ts";
import { readPackageManifest } from "./readPackageManifest.ts";

/** `network.groups` of every package in the chain (D77): built-ins ship the defaults, a later package's group of the same name wins. */
export const readHostGroups = async (chain: PackageChain): Promise<HostGroups> => {
  const manifests = await Promise.all(chain.sources.map(async (source) => readPackageManifest(source.directory)));
  return Object.fromEntries(manifests.flatMap((manifest) => (manifest instanceof WorkOsError ? [] : Object.entries(manifest.network.groups))));
};

/** Where a package in a workspace's chain comes from: shipped with work-os, added by the person (§5.14), or the workspace's own. */
export type PackageOrigin = "bundled" | "installed" | "workspace";

export type PackageEntryCounts = {
  readonly standards: number;
  readonly agents: number;
  readonly skills: number;
  readonly environments: number;
};

/** One package in a workspace's chain, with what it contributes and the files in it that do not parse. */
export type PackageSummary = {
  readonly name: string;
  readonly origin: PackageOrigin;
  readonly directory: string;
  /** workos.yaml as written. */
  readonly manifest: string;
  readonly hasCode: boolean;
  /** The release version, or the Git revision of its folder (see PackageVersion). */
  readonly version: string;
  /** A plugin added as a folder on the server's machine: it is current already and has nothing to pull. */
  readonly isLinked: boolean;
  readonly entryCounts: PackageEntryCounts;
  readonly problems: readonly string[];
};

/** A package to add: a folder on the server's machine (linked, so edits show at once) or a Git URL (cloned). */
export type PackageInstallSource = { readonly kind: "path"; readonly path: string } | { readonly kind: "git"; readonly url: string };

/** A package as a run used it: bundled packages by their release version, the others by Git revision. */
export type PackageVersion = {
  readonly name: string;
  readonly origin: PackageOrigin;
  readonly version: string;
};

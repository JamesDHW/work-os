import type { PackageOrigin } from "@work-os/domain/packages/PackageSummary";
import type { WorkspaceManifest } from "@work-os/protocol/package/workspaceManifest.schema";

export type PackageSource = {
  readonly name: string;
  readonly directory: string;
  readonly origin: PackageOrigin;
};

export type PackageChain = {
  readonly manifest: WorkspaceManifest;
  readonly sources: readonly PackageSource[];
};

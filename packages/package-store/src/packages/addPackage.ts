import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { PackageInstallSource, PackageSummary } from "@work-os/domain/packages/PackageSummary";
import { ConflictError } from "@work-os/shared/ConflictError";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { access, mkdir, mkdtemp, rename, rm, symlink, writeFile } from "fs/promises";
import { isAbsolute, join, resolve } from "path";
import { stringify } from "yaml";

import { MANIFEST_FILE } from "../files/files.constants.ts";
import { isSafeEntryName } from "../files/isSafeEntryName.ts";
import { commitAll } from "../git/commitAll.ts";
import { runGit } from "../git/runGit.ts";
import { readPackageManifest } from "../manifest/readPackageManifest.ts";
import { describePackage } from "./describePackage.ts";
import { CLONE_FOLDER_PREFIX, GIT_URL_PATTERN } from "./packages.constants.ts";

type AddPackageOptions = {
  readonly workspaceDirectory: (workspaceId: WorkspaceId) => string;
  readonly bundledDirectory: string;
  readonly installedDirectory: string;
};

type Placement = {
  readonly name: string;
  readonly target: string;
};

const exists = async (path: string): Promise<boolean> => !((await tryCatchAsync(() => access(path))) instanceof WorkOsError);

// Packages are trusted as code (§5.14): one added here is shared by every workspace on this server and its extension
// code runs in the server process, the same as a bundled package's.
export const createAddPackage = (options: AddPackageOptions) => {
  const placeFor = async (directory: string): Promise<Placement | WorkOsError> => {
    const manifest = await readPackageManifest(directory);
    if (manifest instanceof WorkOsError) return manifest;
    if (!isSafeEntryName(manifest.name)) return new InvalidRequestError(`The package's name "${manifest.name}" must be lowercase letters, digits and hyphens.`);

    const target = join(options.installedDirectory, manifest.name);
    const taken = await Promise.all([exists(target), exists(join(options.bundledDirectory, manifest.name))]);
    if (taken.includes(true)) return new ConflictError(`A package named ${manifest.name} is already installed.`);
    return { name: manifest.name, target };
  };

  const linkFolder = async (path: string): Promise<Placement | WorkOsError> => {
    if (!isAbsolute(path)) return new InvalidRequestError("Give the package folder as an absolute path on the server's machine.");

    const placement = await placeFor(resolve(path));
    if (placement instanceof WorkOsError) return placement;
    const linked = await tryCatchAsync(() => symlink(resolve(path), placement.target, "dir"));
    if (linked instanceof WorkOsError) return linked;
    return placement;
  };

  const cloneRepository = async (url: string): Promise<Placement | WorkOsError> => {
    if (!GIT_URL_PATTERN.test(url)) return new InvalidRequestError("Give an https://, ssh://, file:// or git@ URL.");

    const folder = await tryCatchAsync(() => mkdtemp(join(options.installedDirectory, CLONE_FOLDER_PREFIX)));
    if (folder instanceof WorkOsError) return folder;
    const placement = await cloneInto(folder, url);
    if (placement instanceof WorkOsError) {
      await tryCatchAsync(() => rm(folder, { recursive: true, force: true }));
    }
    return placement;
  };

  const cloneInto = async (folder: string, url: string): Promise<Placement | WorkOsError> => {
    const cloned = await runGit(folder, ["clone", "--quiet", "--depth", "1", "--", url, "."]);
    if (cloned instanceof WorkOsError) return cloned;

    const placement = await placeFor(folder);
    if (placement instanceof WorkOsError) return placement;
    const moved = await tryCatchAsync(() => rename(folder, placement.target));
    if (moved instanceof WorkOsError) return moved;
    return placement;
  };

  const install = async (source: PackageInstallSource): Promise<Placement | WorkOsError> => {
    const prepared = await tryCatchAsync(() => mkdir(options.installedDirectory, { recursive: true }));
    if (prepared instanceof WorkOsError) return prepared;
    if (source.kind === "path") return linkFolder(source.path);
    return cloneRepository(source.url);
  };

  const extendWorkspace = async (workspaceId: WorkspaceId, name: string): Promise<WorkOsError | undefined> => {
    const directory = options.workspaceDirectory(workspaceId);
    const manifest = await readPackageManifest(directory);
    if (manifest instanceof WorkOsError) return manifest;
    if (manifest.extends.includes(name)) return undefined;

    const written = await tryCatchAsync(() => writeFile(join(directory, MANIFEST_FILE), stringify({ ...manifest, extends: [...manifest.extends, name] })));
    if (written instanceof WorkOsError) return written;
    const committed = await commitAll(directory, `Extend the ${name} package`);
    return committed instanceof WorkOsError ? committed : undefined;
  };

  return async (workspaceId: WorkspaceId, source: PackageInstallSource): Promise<PackageSummary | WorkOsError> => {
    const placement = await install(source);
    if (placement instanceof WorkOsError) return placement;

    const extended = await extendWorkspace(workspaceId, placement.name);
    if (extended instanceof WorkOsError) return extended;
    return describePackage({ name: placement.name, directory: placement.target, origin: "installed" });
  };
};

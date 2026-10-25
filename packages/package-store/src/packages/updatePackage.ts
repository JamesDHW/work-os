import type { PackageSummary } from "@work-os/domain/packages/PackageSummary";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { lstat } from "fs/promises";
import { join } from "path";

import { runGit } from "../git/runGit.ts";
import { isInstalled } from "../manifest/resolvePackageChain.ts";
import { describePackage } from "./describePackage.ts";

type UpdatePackageOptions = {
  readonly installedDirectory: string;
};

/** Pulls a cloned plugin (fast-forward only). A linked folder is already current: edits there show at once. */
export const createUpdatePackage = (options: UpdatePackageOptions) => {
  return async (name: string): Promise<PackageSummary | WorkOsError> => {
    const installed = await isInstalled(options.installedDirectory, name);
    if (!installed) return new NotFoundError(`No plugin named ${name} is installed.`);

    const directory = join(options.installedDirectory, name);
    const entry = await tryCatchAsync(() => lstat(directory));
    if (entry instanceof WorkOsError) return entry;
    if (entry.isSymbolicLink()) return new InvalidRequestError(`${name} is a linked folder; its edits show without updating.`);

    const pulled = await runGit(directory, ["pull", "--ff-only", "--quiet"]);
    if (pulled instanceof WorkOsError) return pulled;
    return describePackage({ name, directory, origin: "installed" });
  };
};

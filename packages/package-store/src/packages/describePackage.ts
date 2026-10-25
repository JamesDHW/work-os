import type { PackageSummary } from "@work-os/domain/packages/PackageSummary";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { access } from "fs/promises";
import { join } from "path";

import { readAgent } from "../agents/readAgent.ts";
import { readEnvironment } from "../environments/readEnvironment.ts";
import { AGENTS_FOLDER, ENVIRONMENTS_FOLDER, EXTENSION_ENTRY, MANIFEST_FILE, SKILLS_FOLDER, STANDARDS_FOLDER } from "../files/files.constants.ts";
import { listFolderNames } from "../files/listFolderNames.ts";
import { readTextFile } from "../files/readTextFile.ts";
import type { EntryReader } from "../manifest/chainLookup.ts";
import type { PackageSource } from "../manifest/PackageChain.ts";
import { readPackageManifest } from "../manifest/readPackageManifest.ts";
import { readSkill } from "../skills/readSkill.ts";
import { readStandard } from "../standards/readStandard.ts";

type FolderCheck = {
  readonly valid: number;
  readonly problems: readonly string[];
};

const checkFolder = async (directory: string, folder: string, reader: EntryReader<unknown>): Promise<FolderCheck> => {
  const names = await listFolderNames(join(directory, folder));
  const entries = await Promise.all(names.map(async (name) => reader(join(directory, folder, name), name)));
  const problems = entries.filter((entry): entry is WorkOsError => entry instanceof WorkOsError).map((error) => error.message);
  return { valid: entries.length - problems.length, problems };
};

/** What a package contributes, and every file in it that work-os would skip because it does not parse (`work-os doctor` lists these too). */
export const describePackage = async (source: PackageSource): Promise<PackageSummary> => {
  const [manifestText, manifest, code, standards, agents, skills, environments] = await Promise.all([
    readTextFile(join(source.directory, MANIFEST_FILE)),
    readPackageManifest(source.directory),
    tryCatchAsync(() => access(join(source.directory, EXTENSION_ENTRY))),
    checkFolder(source.directory, STANDARDS_FOLDER, readStandard),
    checkFolder(source.directory, AGENTS_FOLDER, readAgent),
    checkFolder(source.directory, SKILLS_FOLDER, readSkill),
    checkFolder(source.directory, ENVIRONMENTS_FOLDER, readEnvironment),
  ]);
  const manifestProblems = manifest instanceof WorkOsError ? [manifest.message] : [];
  return {
    name: source.name,
    origin: source.origin,
    directory: source.directory,
    manifest: manifestText instanceof WorkOsError ? "" : manifestText,
    hasCode: !(code instanceof WorkOsError),
    entryCounts: { standards: standards.valid, agents: agents.valid, skills: skills.valid, environments: environments.valid },
    problems: [...manifestProblems, ...standards.problems, ...agents.problems, ...skills.problems, ...environments.problems],
  };
};

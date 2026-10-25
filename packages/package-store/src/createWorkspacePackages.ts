import { readStandardHistory } from "./standards/readStandardHistory.ts";
import type { WorkspacePackages } from "@work-os/core/catalogue/WorkspacePackages";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { readAgent } from "./agents/readAgent.ts";
import { readEnvironment } from "./environments/readEnvironment.ts";
import { AGENTS_FOLDER, ENVIRONMENTS_FOLDER, SKILLS_FOLDER, STANDARDS_FOLDER } from "./files/files.constants.ts";
import { runGit } from "./git/runGit.ts";
import { listFromChain, readFromChain, type EntryReader } from "./manifest/chainLookup.ts";
import { readModelAliases } from "./manifest/readModelAliases.ts";
import { readHostGroups } from "./manifest/readHostGroups.ts";
import { resolvePackageChain } from "./manifest/resolvePackageChain.ts";
import { readSkill } from "./skills/readSkill.ts";
import { readStandard } from "./standards/readStandard.ts";
import { createEnsurePackage } from "./workspace/ensurePackage.ts";
import { createSaveModelAlias } from "./workspace/saveDefaultModel.ts";
import { createSaveAgentFile } from "./workspace/saveAgentFile.ts";
import { createSaveEnvironmentFile } from "./workspace/saveEnvironmentFile.ts";
import { createSaveStandardFiles } from "./workspace/saveStandardFiles.ts";
import { createAddPackage } from "./packages/addPackage.ts";
import { createRemovePackage } from "./packages/removePackage.ts";
import { createUpdatePackage } from "./packages/updatePackage.ts";
import { upgradeWorkspacePackage } from "./workspace/upgradeWorkspacePackage.ts";
import { renameManifest } from "./manifest/renameManifest.ts";
import { describePackage } from "./packages/describePackage.ts";
import { readPackageVersion } from "./packages/readPackageVersion.ts";

export type WorkspacePackagesOptions = {
  readonly workspacesDirectory: string;
  readonly bundledDirectory: string;
  readonly installedDirectory: string;
  /** The model a new workspace starts with, decided when the workspace is created from what is configured then. */
  readonly chooseDefaultModel: () => Promise<string>;
};

export const createWorkspacePackages = (options: WorkspacePackagesOptions): WorkspacePackages => {
  const workspaceDirectory = (workspaceId: WorkspaceId): string => join(options.workspacesDirectory, workspaceId);
  const saveModelAlias = createSaveModelAlias({ workspaceDirectory });
  const chainFor = (workspaceId: WorkspaceId) =>
    resolvePackageChain({ workspaceDirectory: workspaceDirectory(workspaceId), bundledDirectory: options.bundledDirectory, installedDirectory: options.installedDirectory });

  const listEntries = async <Entry>(workspaceId: WorkspaceId, folder: string, reader: EntryReader<Entry>) => {
    const chain = await chainFor(workspaceId);
    if (chain instanceof WorkOsError) return chain;
    return listFromChain({ chain, folder }, reader);
  };

  const readEntry = async <Entry>(workspaceId: WorkspaceId, folder: string, name: string, reader: EntryReader<Entry>) => {
    const chain = await chainFor(workspaceId);
    if (chain instanceof WorkOsError) return chain;
    return readFromChain({ chain, folder }, name, reader);
  };

  return {
    ensurePackage: createEnsurePackage({ workspaceDirectory, ...options }),
    readRevision: async (workspaceId) => runGit(workspaceDirectory(workspaceId), ["rev-parse", "HEAD"]),
    listStandards: async (workspaceId) => listEntries(workspaceId, STANDARDS_FOLDER, readStandard),
    readStandard: async (workspaceId, standardId) => readEntry(workspaceId, STANDARDS_FOLDER, standardId, readStandard),
    saveStandard: createSaveStandardFiles({ workspaceDirectory }),
    listAgents: async (workspaceId) => listEntries(workspaceId, AGENTS_FOLDER, readAgent),
    readAgent: async (workspaceId, agentId) => readEntry(workspaceId, AGENTS_FOLDER, agentId, readAgent),
    listEnvironments: async (workspaceId) => listEntries(workspaceId, ENVIRONMENTS_FOLDER, readEnvironment),
    readEnvironment: async (workspaceId, environmentId) => readEntry(workspaceId, ENVIRONMENTS_FOLDER, environmentId, readEnvironment),
    readSkill: async (workspaceId, name) => readEntry(workspaceId, SKILLS_FOLDER, name, readSkill),
    listSkills: async (workspaceId) => listEntries(workspaceId, SKILLS_FOLDER, readSkill),
    saveAgent: createSaveAgentFile({ workspaceDirectory }),
    saveEnvironment: createSaveEnvironmentFile({ workspaceDirectory }),
    readHostGroups: async (workspaceId) => {
      const chain = await chainFor(workspaceId);
      if (chain instanceof WorkOsError) return chain;
      return readHostGroups(chain);
    },
    readModelAliases: async (workspaceId) => {
      const chain = await chainFor(workspaceId);
      if (chain instanceof WorkOsError) return chain;
      return readModelAliases(chain);
    },
    saveDefaultModel: async (workspaceId, model) => saveModelAlias(workspaceId, "default", model),
    saveModelTier: async (workspaceId, tier, model) => saveModelAlias(workspaceId, tier, model),
    listPackages: async (workspaceId) => {
      const chain = await chainFor(workspaceId);
      if (chain instanceof WorkOsError) return chain;
      return Promise.all(chain.sources.map(describePackage));
    },
    readPackageVersions: async (workspaceId) => {
      const chain = await chainFor(workspaceId);
      if (chain instanceof WorkOsError) return chain;
      return Promise.all(chain.sources.map(readPackageVersion));
    },
    addPackage: createAddPackage({ workspaceDirectory, ...options }),
    updatePackage: createUpdatePackage(options),
    removePackage: createRemovePackage({ workspaceDirectory }),
    renamePackage: async (workspaceId, name) => renameManifest(workspaceDirectory(workspaceId), name),
    upgradePackage: async (workspaceId) => upgradeWorkspacePackage({ workspaceDirectory: workspaceDirectory(workspaceId), bundledDirectory: options.bundledDirectory }),
    readStandardHistory: async (workspaceId, standardId, limit) => readStandardHistory(workspaceDirectory(workspaceId), standardId, limit),
    readStandardSettings: async (workspaceId) => {
      const chain = await chainFor(workspaceId);
      if (chain instanceof WorkOsError) return chain;
      return chain.manifest.standards;
    },
  };
};

import type { JsonObject } from "@work-os/domain/json/Json";
import type { StandardChange } from "@work-os/domain/standards/StandardChange";
import type { AgentPreset } from "@work-os/domain/agents/AgentPreset";
import type { HostGroups } from "@work-os/domain/egress/HostGroups";
import type { EnvironmentDefinition } from "@work-os/domain/environments/EnvironmentDefinition";
import type { AgentId, EnvironmentId, StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelTier } from "@work-os/domain/models/ModelTier";
import type { PackageInstallSource, PackageSummary, PackageVersion } from "@work-os/domain/packages/PackageSummary";
import type { Skill } from "@work-os/domain/skills/Skill";
import type { Standard } from "@work-os/domain/standards/Standard";
import type { Workspace } from "@work-os/domain/workspaces/Workspace";
import type { NotFoundError } from "@work-os/shared/NotFoundError";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type ModelAliases = Readonly<Record<string, string>>;

export type StandardSettings = {
  readonly criteriaLineBudget: number;
};

export type WorkspacePackages = {
  readonly ensurePackage: (workspace: Workspace) => Promise<string | WorkOsError>;
  readonly readRevision: (workspaceId: WorkspaceId) => Promise<string | WorkOsError>;
  readonly listStandards: (workspaceId: WorkspaceId) => Promise<readonly Standard[] | WorkOsError>;
  readonly readStandard: (workspaceId: WorkspaceId, standardId: StandardId) => Promise<Standard | NotFoundError | WorkOsError>;
  readonly saveStandard: (workspaceId: WorkspaceId, standard: Standard) => Promise<Standard | WorkOsError>;
  readonly listAgents: (workspaceId: WorkspaceId) => Promise<readonly AgentPreset[] | WorkOsError>;
  readonly readAgent: (workspaceId: WorkspaceId, agentId: AgentId) => Promise<AgentPreset | NotFoundError | WorkOsError>;
  readonly listEnvironments: (workspaceId: WorkspaceId) => Promise<readonly EnvironmentDefinition[] | WorkOsError>;
  readonly readEnvironment: (
    workspaceId: WorkspaceId,
    environmentId: EnvironmentId,
  ) => Promise<EnvironmentDefinition | NotFoundError | WorkOsError>;
  readonly readSkill: (workspaceId: WorkspaceId, name: string) => Promise<Skill | NotFoundError | WorkOsError>;
  readonly listSkills: (workspaceId: WorkspaceId) => Promise<readonly Skill[] | WorkOsError>;
  readonly saveAgent: (workspaceId: WorkspaceId, agent: AgentPreset) => Promise<AgentPreset | WorkOsError>;
  readonly saveEnvironment: (workspaceId: WorkspaceId, environmentId: EnvironmentId, devcontainer: JsonObject) => Promise<EnvironmentDefinition | WorkOsError>;
  readonly readModelAliases: (workspaceId: WorkspaceId) => Promise<ModelAliases | WorkOsError>;
  /** `network.groups` across the chain (D77); an environment's own groups are on its definition. */
  readonly readHostGroups: (workspaceId: WorkspaceId) => Promise<HostGroups | WorkOsError>;
  readonly saveDefaultModel: (workspaceId: WorkspaceId, model: string) => Promise<WorkOsError | undefined>;
  readonly saveModelTier: (workspaceId: WorkspaceId, tier: ModelTier, model: string) => Promise<WorkOsError | undefined>;
  readonly readStandardSettings: (workspaceId: WorkspaceId) => Promise<StandardSettings | WorkOsError>;
  /** Every package in the workspace's chain, lowest precedence first, with validation problems. */
  readonly listPackages: (workspaceId: WorkspaceId) => Promise<readonly PackageSummary[] | WorkOsError>;
  /** Each package in the chain with its version, for the run spec. */
  readonly readPackageVersions: (workspaceId: WorkspaceId) => Promise<readonly PackageVersion[] | WorkOsError>;
  /** Installs a plugin for the server and adds it to the workspace's extends (D71). */
  readonly addPackage: (workspaceId: WorkspaceId, source: PackageInstallSource) => Promise<PackageSummary | WorkOsError>;
  /** Pulls an installed plugin's clone; shared by every workspace that extends it. */
  readonly updatePackage: (name: string) => Promise<PackageSummary | WorkOsError>;
  /** Drops a plugin from the workspace's extends; the installed folder stays for other workspaces. */
  readonly removePackage: (workspaceId: WorkspaceId, name: string) => Promise<WorkOsError | undefined>;
  /** Brings a workspace package written by an earlier version up to date, once per start; says what it changed. */
  readonly upgradePackage: (workspaceId: WorkspaceId) => Promise<readonly string[] | WorkOsError>;
  /** Renames the workspace package (`name` in workos.yaml) with the workspace. */
  readonly renamePackage: (workspaceId: WorkspaceId, name: string) => Promise<WorkOsError | undefined>;
  /** Saved versions of a standard in the workspace package, newest first. */
  readonly readStandardHistory: (workspaceId: WorkspaceId, standardId: StandardId, limit: number) => Promise<readonly StandardChange[] | WorkOsError>;
};

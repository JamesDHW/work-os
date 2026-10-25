import type { ProjectId, RunId, StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { chooseRunModel } from "@work-os/domain/models/chooseRunModel";
import { findBinding } from "@work-os/domain/projects/findBinding";
import { composeRunSpec } from "@work-os/domain/runs/composeRunSpec";
import type { RunSpec } from "@work-os/domain/runs/RunSpec";
import type { RunTrigger } from "@work-os/domain/runs/RunTrigger";
import type { Autonomy } from "@work-os/domain/standards/Autonomy";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";

export type ComposeRunSpecInput = {
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId;
  readonly projectId: ProjectId;
  readonly standardId: StandardId;
  readonly prompt: string;
  readonly trigger: RunTrigger;
  readonly autonomy?: Autonomy | undefined;
};

type ComposeRunSpecForProjectDependencies = {
  readonly projectStore: Pick<ProjectStore, "findProject">;
  readonly workspacePackages: Pick<WorkspacePackages, "readStandard" | "readAgent" | "readEnvironment" | "readModelAliases" | "readRevision" | "listSkills" | "readPackageVersions" | "readHostGroups">;
};

export type ComposeRunSpecForProject = (input: ComposeRunSpecInput) => Promise<RunSpec | WorkOsError>;

export const createComposeRunSpecForProject = (dependencies: ComposeRunSpecForProjectDependencies): ComposeRunSpecForProject => {
  return async (input) => {
    const packages = dependencies.workspacePackages;
    const project = await dependencies.projectStore.findProject(input.workspaceId, input.projectId);
    if (project instanceof WorkOsError) return project;

    const standard = await packages.readStandard(input.workspaceId, input.standardId);
    if (standard instanceof WorkOsError) return standard;

    const binding = findBinding(project, standard.id);

    const [agent, environment, aliases, packageRevision, skills, packageVersions, hostGroups] = await Promise.all([
      packages.readAgent(input.workspaceId, standard.agentId),
      packages.readEnvironment(input.workspaceId, binding?.environmentId ?? project.environmentId),
      packages.readModelAliases(input.workspaceId),
      packages.readRevision(input.workspaceId),
      packages.listSkills(input.workspaceId),
      packages.readPackageVersions(input.workspaceId),
      packages.readHostGroups(input.workspaceId),
    ]);
    if (agent instanceof WorkOsError) return agent;
    if (environment instanceof WorkOsError) return environment;
    if (aliases instanceof WorkOsError) return aliases;
    if (packageRevision instanceof WorkOsError) return packageRevision;
    if (packageVersions instanceof WorkOsError) return packageVersions;
    if (hostGroups instanceof WorkOsError) return hostGroups;

    const model = chooseRunModel(agent, standard, aliases);
    if (model instanceof WorkOsError) return model;

    const governedStandard = input.autonomy === undefined ? standard : { ...standard, autonomy: input.autonomy };
    const skillDescriptions = Object.fromEntries(skills instanceof WorkOsError ? [] : skills.map((skill) => [skill.name, skill.description]));
    const spec = composeRunSpec({ ...input, project, standard: governedStandard, agent, environment, model, packageRevision, skillDescriptions, packages: packageVersions, binding, hostGroups });
    const unknownGroups = spec.resolution?.unknownGroups ?? [];
    if (unknownGroups.length > 0) return new InvalidRequestError(`No host group is called ${unknownGroups.join(", ")}; define it in workos.yaml's network.groups or the environment.`);

    return spec;
  };
};

import type { AgentPreset } from "../agents/AgentPreset.ts";
import type { ModelReference } from "../agents/ModelReference.ts";
import type { HostGroups } from "../egress/HostGroups.ts";
import type { EnvironmentDefinition } from "../environments/EnvironmentDefinition.ts";
import type { PackageVersion } from "../packages/PackageSummary.ts";
import type { RunId } from "../identifiers/Identifiers.ts";
import type { Project } from "../projects/Project.ts";
import type { StandardBinding } from "../projects/StandardBinding.ts";
import type { Standard } from "../standards/Standard.ts";
import { resolveRunSettings } from "./resolveRunSettings.ts";
import type { RunSpec } from "./RunSpec.ts";
import type { RunTrigger } from "./RunTrigger.ts";

export type RunSpecIngredients = {
  readonly runId: RunId;
  readonly prompt: string;
  readonly project: Project;
  readonly standard: Standard;
  readonly packageRevision: string;
  readonly agent: AgentPreset;
  readonly model: ModelReference;
  readonly environment: EnvironmentDefinition;
  readonly trigger: RunTrigger;
  /** Descriptions of the skills the workspace has; the run gets those of its own skills. */
  readonly skillDescriptions: Readonly<Record<string, string>>;
  readonly packages: readonly PackageVersion[];
  /** The project's binding of the standard (D73), or null when the project does not bind it. */
  readonly binding: StandardBinding | null;
  readonly hostGroups: HostGroups;
};

export const composeRunSpec = (ingredients: RunSpecIngredients): RunSpec => {
  const { standard, agent, environment, project } = ingredients;
  const settings = resolveRunSettings({ standard, environment, binding: ingredients.binding, hostGroups: ingredients.hostGroups });

  return {
    runId: ingredients.runId,
    prompt: ingredients.prompt,
    project: { id: project.id, runnerId: project.location.runnerId, path: project.location.path },
    standard: {
      id: standard.id,
      packageRevision: ingredients.packageRevision,
      criteria: settings.criteria,
      method: standard.method,
      checks: settings.checks,
      review: standard.review,
      autonomy: standard.autonomy,
    },
    agent: { id: agent.id, model: ingredients.model, thinkingLevel: agent.thinkingLevel, instructions: agent.instructions },
    skills: sortedUnique([...agent.skills, ...standard.skills]),
    skillDescriptions: Object.fromEntries(sortedUnique([...agent.skills, ...standard.skills]).map((skill) => [skill, ingredients.skillDescriptions[skill] ?? ""])),
    capabilities: sortedUnique(standard.capabilities),
    environment: {
      id: environment.id,
      devcontainer: environment.devcontainer,
      egress: settings.egress,
      secretFiles: environment.secretFiles,
      inspectTls: environment.inspectTls,
    },
    trigger: ingredients.trigger,
    packages: ingredients.packages,
    resolution: settings.resolution,
  };
};

const sortedUnique = <Value extends string>(values: readonly Value[]): readonly Value[] => {
  return [...new Set(values)].toSorted();
};

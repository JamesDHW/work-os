import { expandHostGroups } from "../egress/expandHostGroups.ts";
import type { HostGroups } from "../egress/HostGroups.ts";
import type { EnvironmentDefinition } from "../environments/EnvironmentDefinition.ts";
import type { StandardBinding } from "../projects/StandardBinding.ts";
import type { Check, Standard } from "../standards/Standard.ts";
import type { RunResolution } from "./RunResolution.ts";

export type RunSettings = {
  readonly checks: readonly Check[];
  readonly criteria: string;
  /** The hosts the run may reach, groups expanded (D77). */
  readonly egress: readonly string[];
  readonly resolution: RunResolution;
};

export type RunSettingsInput = {
  readonly standard: Standard;
  readonly environment: EnvironmentDefinition;
  readonly binding: StandardBinding | null;
  /** The workspace's host groups; the environment's own win over them. */
  readonly hostGroups: HostGroups;
};

/** A standard as one project runs it (D73): the binding's checks replace the standard's, its egress and criteria add to them. */
export const resolveRunSettings = ({ standard, environment, binding, hostGroups }: RunSettingsInput): RunSettings => {
  const egressSources = [
    ...environment.egress.map((host) => [host, "environment"] as const),
    ...standard.egress.map((host) => [host, "standard"] as const),
    ...(binding?.egress ?? []).map((host) => [host, "binding"] as const),
  ];
  const egress = Object.fromEntries(egressSources.toReversed());
  const expanded = expandHostGroups(Object.keys(egress), { ...hostGroups, ...environment.groups });
  const localCriteria = binding?.criteria ?? null;
  const localChecks = binding?.checks ?? null;
  const hasLocalEnvironment = binding !== null && binding.environmentId !== null;

  return {
    checks: localChecks ?? standard.checks,
    criteria: localCriteria === null ? standard.criteria : `${standard.criteria.trimEnd()}\n\nIn this project:\n${localCriteria.trim()}`,
    egress: expanded.hosts,
    resolution: {
      isBound: binding !== null,
      checks: localChecks === null ? "standard" : "binding",
      environment: hasLocalEnvironment ? "binding" : "project",
      criteria: localCriteria === null ? "standard" : "standardAndBinding",
      egress,
      unknownGroups: expanded.unknownGroups,
    },
  };
};

import type { z } from "@hono/zod-openapi";
import type { AgentPreset } from "@work-os/domain/agents/AgentPreset";
import type { CapabilityDefinition } from "@work-os/domain/capabilities/CapabilityDefinition";
import { evaluatePolicyTests } from "@work-os/domain/egress/evaluatePolicyTests";
import { expandHostGroups } from "@work-os/domain/egress/expandHostGroups";
import type { HostGroups } from "@work-os/domain/egress/HostGroups";
import type { EnvironmentDefinition } from "@work-os/domain/environments/EnvironmentDefinition";
import type { Standard } from "@work-os/domain/standards/Standard";

import type { AgentPresetSchema, CapabilitySchema, EnvironmentSchema, StandardSchema } from "@work-os/protocol/api/catalogue.schema";

import { toOpaqueJson } from "../http/toOpaqueJson.ts";

export type StandardBody = z.output<typeof StandardSchema>;
export type AgentBody = z.output<typeof AgentPresetSchema>;
export type EnvironmentBody = z.output<typeof EnvironmentSchema>;
export type CapabilityBody = z.output<typeof CapabilitySchema>;

export const toStandardBody = (standard: Standard): StandardBody => ({
  ...standard,
  skills: [...standard.skills],
  capabilities: [...standard.capabilities],
  egress: [...standard.egress],
  checks: [...standard.checks],
});

export const toAgentBody = (agent: AgentPreset): AgentBody => ({ ...agent, skills: [...agent.skills] });

/** An environment with its groups expanded and its policy tests evaluated against the result (D77). */
export const toEnvironmentBody = (environment: EnvironmentDefinition, hostGroups: HostGroups): EnvironmentBody => {
  const expanded = expandHostGroups(environment.egress, { ...hostGroups, ...environment.groups });
  return {
    ...environment,
    devcontainer: toOpaqueJson(environment.devcontainer),
    egress: [...environment.egress],
    secretFiles: [...environment.secretFiles],
    groups: Object.fromEntries(Object.entries(environment.groups).map(([name, hosts]) => [name, [...hosts]])),
    tests: environment.tests.map((test) => ({ ...test })),
    allowedHosts: [...expanded.hosts],
    unknownGroups: [...expanded.unknownGroups],
    testResults: evaluatePolicyTests(environment.tests, expanded.hosts).map((result) => ({ ...result })),
  };
};

export const toCapabilityBody = (capability: CapabilityDefinition): CapabilityBody => ({ ...capability, editableFields: [...capability.editableFields] });

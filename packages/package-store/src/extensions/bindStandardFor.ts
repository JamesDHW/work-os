import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import { toStandardId } from "@work-os/domain/identifiers/Identifiers";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsBindingRequest } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { resolveProject } from "./resolveProject.ts";

/** D73: a binding is the project's; the standard stays in the workspace and other projects keep their own bindings. */
export const bindStandardFor = async (operations: WorkOsOperations, actor: CapabilityActor, request: WorkOsBindingRequest): Promise<string | CapabilityError> => {
  const project = await resolveProject(operations, actor.workspaceId, request.project);
  if (project instanceof CapabilityError) return project;

  const binding: StandardBinding = {
    standardId: toStandardId(request.standardId),
    checks: request.checks === undefined ? null : request.checks.map((command) => ({ name: command, command })),
    egress: request.egress ?? [],
    environmentId: null,
    criteria: request.criteria ?? null,
  };
  const others = project.standards.filter((existing) => existing.standardId !== binding.standardId);
  const updated = await operations.updateProject({ workspaceId: actor.workspaceId, projectId: project.id, standards: [...others, binding] });
  if (updated instanceof WorkOsError) return new CapabilityError(updated.message, { cause: updated });
  return `Bound ${request.standardId} to ${project.name}.`;
};

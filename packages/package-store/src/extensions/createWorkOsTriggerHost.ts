import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import type { TriggerView } from "@work-os/core/triggers/listTriggerViews";
import { toStandardId, toTriggerId } from "@work-os/domain/identifiers/Identifiers";
import type { Autonomy } from "@work-os/domain/standards/Autonomy";
import { AUTONOMY_LEVELS } from "@work-os/domain/standards/Autonomy.constants";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsHost, WorkOsTriggerRequest } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { resolveProject } from "./resolveProject.ts";

type TriggerHost = Pick<WorkOsHost, "listTriggers" | "createTrigger" | "updateTrigger" | "deleteTrigger">;

const toCapabilityError = (error: WorkOsError): CapabilityError => new CapabilityError(error.message, { cause: error });

const toAutonomy = (value: string): Autonomy | CapabilityError => {
  const autonomy = AUTONOMY_LEVELS.find((level) => level === value);
  if (autonomy !== undefined) return autonomy;

  return new CapabilityError(`Autonomy must be one of ${AUTONOMY_LEVELS.join(", ")}, not "${value}".`);
};

const resolveOptionalProject = async (operations: WorkOsOperations, actor: CapabilityActor, idOrName: string | undefined) => {
  if (idOrName === undefined) return undefined;

  return resolveProject(operations, actor.workspaceId, idOrName);
};

const toOptionalAutonomy = (value: string | undefined): Autonomy | CapabilityError | undefined => {
  if (value === undefined) return undefined;

  return toAutonomy(value);
};

export const createWorkOsTriggerHost = (operations: WorkOsOperations, actor: CapabilityActor): TriggerHost => ({
  listTriggers: async () => {
    const views = await operations.triggers.listTriggerViews(actor.workspaceId);
    return views instanceof WorkOsError ? toCapabilityError(views) : views.map(toTriggerListing);
  },
  createTrigger: async (request) => {
    if (actor.userId === null) return new CapabilityError("Only a person can create triggers.");

    const fields = await resolveTriggerFields(operations, actor, request);
    if (fields instanceof CapabilityError) return fields;

    const trigger = await operations.triggers.createTrigger({ ...fields, workspaceId: actor.workspaceId, userId: actor.userId, isEnabled: true });
    return trigger instanceof WorkOsError ? toCapabilityError(trigger) : trigger.id;
  },
  updateTrigger: async (triggerId, change) => {
    const project = await resolveOptionalProject(operations, actor, change.project);
    if (project instanceof CapabilityError) return project;
    const autonomy = toOptionalAutonomy(change.autonomy);
    if (autonomy instanceof CapabilityError) return autonomy;

    const updated = await operations.triggers.updateTrigger({
      workspaceId: actor.workspaceId,
      triggerId: toTriggerId(triggerId),
      change: {
        name: change.name,
        promptTemplate: change.promptTemplate,
        when: change.when,
        isEnabled: change.isEnabled,
        autonomy,
        projectId: project?.id,
        standardId: change.standardId === undefined ? undefined : toStandardId(change.standardId),
      },
    });
    return updated instanceof WorkOsError ? toCapabilityError(updated) : updated.id;
  },
  deleteTrigger: async (triggerId) => {
    const deleted = await operations.triggers.deleteTrigger(actor.workspaceId, toTriggerId(triggerId));
    return deleted instanceof WorkOsError ? toCapabilityError(deleted) : triggerId;
  },
});

const resolveTriggerFields = async (operations: WorkOsOperations, actor: CapabilityActor, request: WorkOsTriggerRequest) => {
  const project = await resolveProject(operations, actor.workspaceId, request.project);
  if (project instanceof CapabilityError) return project;
  const autonomy = toAutonomy(request.autonomy);
  if (autonomy instanceof CapabilityError) return autonomy;

  return { name: request.name, standardId: toStandardId(request.standardId), projectId: project.id, autonomy, promptTemplate: request.promptTemplate, when: request.when };
};

const toTriggerListing = (view: TriggerView) => ({
  id: view.trigger.id,
  name: view.trigger.name,
  description: view.description,
  standardId: view.trigger.standardId,
  projectId: view.trigger.projectId,
  autonomy: view.trigger.autonomy,
  isEnabled: view.trigger.isEnabled,
  nextFireAt: view.nextFireAt,
  lastFiredAt: view.trigger.lastFiredAt,
});

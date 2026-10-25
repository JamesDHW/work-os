import type { ConnectionId, EnvironmentId, ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { EventBus } from "../events/EventBus.ts";
import type { ProjectStore } from "./ProjectStore.ts";

export type UpdateProjectInput = {
  readonly workspaceId: WorkspaceId;
  readonly projectId: ProjectId;
  /** The connections its runs use; per kind, a listed connection is the only one of that kind they may use (D18). */
  readonly connectionIds?: readonly ConnectionId[] | undefined;
  readonly environmentId?: EnvironmentId | undefined;
  /** Replaces the project's bindings (D73); each standard must exist and appear once. */
  readonly standards?: readonly StandardBinding[] | undefined;
};

type UpdateProjectDependencies = {
  readonly projectStore: Pick<ProjectStore, "updateProject">;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
  readonly workspacePackages: Pick<WorkspacePackages, "readEnvironment" | "listStandards">;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type UpdateProject = (input: UpdateProjectInput) => Promise<Project | WorkOsError>;

/** Changes which connections, environment and standards a project's runs use; all must exist in the workspace. */
export const createUpdateProject = (dependencies: UpdateProjectDependencies): UpdateProject => {
  return async (input) => {
    const checked = await checkChange(dependencies, input);
    if (checked instanceof WorkOsError) return checked;

    const bindings = await checkBindings(dependencies, input);
    if (bindings instanceof WorkOsError) return bindings;

    const change = { connectionIds: input.connectionIds, environmentId: input.environmentId, standards: input.standards };
    const updated = await dependencies.projectStore.updateProject(input.workspaceId, input.projectId, change);
    if (updated instanceof WorkOsError) return updated;
    dependencies.eventBus.publish({ kind: "projectsUpdated", workspaceId: input.workspaceId });
    return updated;
  };
};

const checkChange = async (dependencies: UpdateProjectDependencies, input: UpdateProjectInput): Promise<WorkOsError | undefined> => {
  if (input.environmentId !== undefined) {
    const environment = await dependencies.workspacePackages.readEnvironment(input.workspaceId, input.environmentId);
    if (environment instanceof WorkOsError) return new InvalidRequestError(`There is no environment ${input.environmentId}.`, { cause: environment });
  }
  if (input.connectionIds === undefined) return undefined;

  const connections = await dependencies.connectionStore.listConnections(input.workspaceId);
  if (connections instanceof WorkOsError) return connections;
  const unknown = input.connectionIds.filter((connectionId) => !connections.some((connection) => connection.id === connectionId));
  if (unknown.length > 0) return new InvalidRequestError(`There is no connection ${unknown.join(", ")} in this workspace.`);
  return undefined;
};

const checkBindings = async (dependencies: UpdateProjectDependencies, input: UpdateProjectInput): Promise<WorkOsError | undefined> => {
  if (input.standards === undefined) return undefined;

  const standards = await dependencies.workspacePackages.listStandards(input.workspaceId);
  if (standards instanceof WorkOsError) return standards;
  const boundIds = input.standards.map((binding) => binding.standardId);
  const unknown = boundIds.filter((standardId) => !standards.some((standard) => standard.id === standardId));
  if (unknown.length > 0) return new InvalidRequestError(`There is no standard ${unknown.join(", ")} in this workspace.`);
  const isRepeated = new Set(boundIds).size !== boundIds.length;
  if (isRepeated) return new InvalidRequestError("Bind each standard once.");

  return undefined;
};

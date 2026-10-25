import { isValidFilterPattern } from "@work-os/domain/triggers/isValidFilterPattern";
import type { Trigger } from "@work-os/domain/triggers/Trigger";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import { computeNextFireTimes } from "./computeNextFireTimes.ts";
import type { TriggerSourceRegistry } from "./TriggerSourceRegistry.ts";

type ValidateTriggerDependencies = {
  readonly projectStore: Pick<ProjectStore, "findProject">;
  readonly workspacePackages: Pick<WorkspacePackages, "readStandard">;
  readonly triggerSourceRegistry: TriggerSourceRegistry;
};

export type ValidateTrigger = (trigger: Trigger) => Promise<WorkOsError | undefined>;

/** A trigger names a standard and a project that exist, and a schedule that parses or a source that is installed. */
export const createValidateTrigger = (dependencies: ValidateTriggerDependencies): ValidateTrigger => {
  return async (trigger) => {
    const [project, standard] = await Promise.all([
      dependencies.projectStore.findProject(trigger.workspaceId, trigger.projectId),
      dependencies.workspacePackages.readStandard(trigger.workspaceId, trigger.standardId),
    ]);
    if (project instanceof WorkOsError) return new InvalidRequestError(`Project ${trigger.projectId} does not exist.`, { cause: project });
    if (standard instanceof WorkOsError) return new InvalidRequestError(`Standard ${trigger.standardId} does not exist.`, { cause: standard });

    return validateWhen(dependencies, trigger);
  };
};

const validateWhen = async (dependencies: ValidateTriggerDependencies, trigger: Trigger): Promise<WorkOsError | undefined> => {
  switch (trigger.when.kind) {
    case "schedule": {
      const fireTimes = computeNextFireTimes(trigger.when.cron, trigger.createdAt, 1);
      return fireTimes instanceof WorkOsError ? fireTimes : undefined;
    }
    case "event": {
      const invalid = trigger.when.filters.find((filter) => !isValidFilterPattern(filter));
      if (invalid !== undefined) return new InvalidRequestError(`The ${invalid.field} pattern "${invalid.value}" is not a valid regular expression.`);
      const sources = await dependencies.triggerSourceRegistry.listTriggerSources(trigger.workspaceId);
      if (sources instanceof WorkOsError) return sources;
      const { source } = trigger.when;
      const isInstalled = sources.some((candidate) => candidate.definition.id === source);
      if (isInstalled) return undefined;
      return new InvalidRequestError(`No installed package provides the trigger source "${source}".`);
    }
    default:
      return trigger.when satisfies never;
  }
};

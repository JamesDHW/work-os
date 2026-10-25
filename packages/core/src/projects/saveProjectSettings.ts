import type { ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Project } from "@work-os/domain/projects/Project";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { ProjectStore } from "./ProjectStore.ts";

export type SaveProjectSettingsInput = {
  readonly workspaceId: WorkspaceId;
  readonly projectId: ProjectId;
  /** Merged into the project's settings; an empty value removes that key. */
  readonly settings: Readonly<Record<string, string>>;
};

type SaveProjectSettingsDependencies = {
  readonly projectStore: Pick<ProjectStore, "findProject" | "saveProjectSettings">;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type SaveProjectSettings = (input: SaveProjectSettingsInput) => Promise<Project | WorkOsError>;

export const createSaveProjectSettings = (dependencies: SaveProjectSettingsDependencies): SaveProjectSettings => {
  return async (input) => {
    const project = await dependencies.projectStore.findProject(input.workspaceId, input.projectId);
    if (project instanceof WorkOsError) return project;

    const merged = Object.entries({ ...project.settings, ...input.settings }).filter(([, value]) => value.trim().length > 0);
    const saved = await dependencies.projectStore.saveProjectSettings(input.workspaceId, input.projectId, Object.fromEntries(merged));
    if (saved instanceof WorkOsError) return saved;

    dependencies.eventBus.publish({ kind: "projectsUpdated", workspaceId: input.workspaceId });
    return saved;
  };
};

import { PROJECT_SCOPE_STORAGE_KEY } from "./projectScope.constants.ts";

/** The last scope chosen in this browser for a workspace: a project id, "" for All projects, or null before any choice. */
export const readStoredProjectScope = (workspaceId: string): string | null => localStorage.getItem(`${PROJECT_SCOPE_STORAGE_KEY}.${workspaceId}`);

export const storeProjectScope = (workspaceId: string, projectId: string | null): void => {
  localStorage.setItem(`${PROJECT_SCOPE_STORAGE_KEY}.${workspaceId}`, projectId ?? "");
};

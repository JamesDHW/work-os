import { useNavigate, useSearch } from "@tanstack/react-router";

import { storeProjectScope } from "./storedProjectScope.ts";

export type ProjectScope = {
  /** The project the app is scoped to (D75), or null for All projects. */
  readonly projectId: string | null;
  readonly setProjectId: (projectId: string | null) => void;
};

/** The scope lives in the URL (`?project=`) so links carry it; choosing one stays on the current page. */
export const useProjectScope = (workspaceId: string): ProjectScope => {
  const navigate = useNavigate();
  const search = useSearch({ from: "/w/$workspaceId" });

  return {
    projectId: search.project ?? null,
    setProjectId: (projectId) => {
      storeProjectScope(workspaceId, projectId);
      void navigate({ to: ".", search: (previous) => ({ ...previous, project: projectId ?? undefined }) });
    },
  };
};

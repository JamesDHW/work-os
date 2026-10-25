import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";

import type { Project } from "#web/api/apiTypes.ts";
import { readStoredProjectScope } from "./storedProjectScope.ts";

/** When the URL names no scope, the one last chosen in this browser applies, if that project still exists (D75). */
export const useStoredProjectScope = (workspaceId: string, projects: readonly Project[]): void => {
  const navigate = useNavigate();
  const search = useSearch({ from: "/w/$workspaceId" });
  const hasScope = search.project !== undefined;

  useEffect(() => {
    if (hasScope) return;

    const stored = readStoredProjectScope(workspaceId);
    const isKnown = projects.some((project) => project.id === stored);
    if (isKnown) {
      void navigate({ to: ".", search: (previous) => ({ ...previous, project: stored ?? undefined }), replace: true });
    }
  }, [hasScope, workspaceId, projects, navigate]);
};

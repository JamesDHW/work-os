import { useNavigate } from "@tanstack/react-router";

export type ProjectTableModel = {
  readonly handleRowOpen: (projectId: string) => () => void;
};

export const useProjectTable = (workspaceId: string): ProjectTableModel => {
  const navigate = useNavigate();
  return { handleRowOpen: (projectId) => () => void navigate({ to: "/w/$workspaceId/p/$projectId", params: { workspaceId, projectId } }) };
};

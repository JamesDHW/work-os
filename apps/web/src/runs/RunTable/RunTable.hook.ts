import { useNavigate } from "@tanstack/react-router";

export type RunTableModel = {
  readonly handleRowOpen: (runId: string) => () => void;
};

export const useRunTable = (workspaceId: string): RunTableModel => {
  const navigate = useNavigate();
  return { handleRowOpen: (runId) => () => void navigate({ to: "/w/$workspaceId/runs/$runId", params: { workspaceId, runId } }) };
};

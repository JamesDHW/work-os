import { useNavigate } from "@tanstack/react-router";

export type StandardsScreenModel = {
  readonly handleRowOpen: (standardId: string) => () => void;
};

export const useStandardsScreen = (workspaceId: string): StandardsScreenModel => {
  const navigate = useNavigate();
  return { handleRowOpen: (standardId) => () => void navigate({ to: "/w/$workspaceId/standards/$standardId", params: { workspaceId, standardId } }) };
};

import { useEffect, useState } from "react";

import type { Observation, Standard } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";

export type StandardProposalData = {
  readonly current: Standard | null;
  readonly observations: readonly Observation[];
};

/** The standard as it is now and its observations, to show a proposal against. */
export const useStandardProposal = (workspaceId: string, standardId: string): StandardProposalData => {
  const [proposal, setProposal] = useState<StandardProposalData>({ current: null, observations: [] });

  useEffect(() => {
    const load = async (): Promise<void> => {
      const [standard, observations] = await Promise.all([
        apiClient.GET("/api/w/{workspaceId}/standards/{standardId}", { params: { path: { workspaceId, standardId } } }),
        apiClient.GET("/api/w/{workspaceId}/observations", { params: { path: { workspaceId }, query: { standardId, limit: 100 } } }),
      ]);
      setProposal({ current: standard.data ?? null, observations: observations.data ?? [] });
    };
    void load();
  }, [workspaceId, standardId]);

  return proposal;
};

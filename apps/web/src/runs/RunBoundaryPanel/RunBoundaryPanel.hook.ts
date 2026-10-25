import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type RunBoundaryModel = {
  readonly busyHost: string | null;
  readonly handleAllow: (host: string) => () => void;
};

/** "Allow" adds a blocked host to the run's standard's egress, so the next run of it may reach the host. */
export const useRunBoundary = (workspaceId: string, standardId: string): RunBoundaryModel => {
  const router = useRouter();
  const [busyHost, setBusyHost] = useState<string | null>(null);

  const allow = async (host: string): Promise<void> => {
    setBusyHost(host);
    const params = { path: { workspaceId, standardId } };
    const current = await apiClient.GET("/api/w/{workspaceId}/standards/{standardId}", { params });
    if (current.data === undefined) {
      setBusyHost(null);
      showToast({ tone: "danger", message: describeFailure(current) ?? "Could not read the standard." });
      return;
    }
    const egress = [...new Set([...current.data.egress, host])];
    const saved = await apiClient.PUT("/api/w/{workspaceId}/standards/{standardId}", { params, body: { ...current.data, egress } });
    setBusyHost(null);
    const failure = describeFailure(saved);
    showToast(failure === null ? { tone: "success", message: `${standardId} may now reach ${host}.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return { busyHost, handleAllow: (host) => () => void allow(host) };
};

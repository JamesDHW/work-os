import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type RunScreenModel = {
  readonly isStopping: boolean;
  readonly handleStop: () => void;
};

export const useRunScreen = (workspaceId: string, runId: string): RunScreenModel => {
  const router = useRouter();
  const [isStopping, setIsStopping] = useState(false);

  const stopRun = async (): Promise<void> => {
    setIsStopping(true);
    const result = await apiClient.POST("/api/w/{workspaceId}/runs/{runId}/stop", { params: { path: { workspaceId, runId } } });
    setIsStopping(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
    }
    await router.invalidate();
  };

  return { isStopping, handleStop: () => void stopRun() };
};

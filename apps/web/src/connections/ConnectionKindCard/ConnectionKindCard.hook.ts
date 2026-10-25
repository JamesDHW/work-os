import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type TestOutcome = { readonly isWorking: boolean; readonly message: string };

export type ConnectionKindCardModel = {
  readonly isAdding: boolean;
  readonly busyAction: string | null;
  readonly outcomes: Readonly<Record<string, TestOutcome>>;
  readonly handleAddOpenChange: (isOpen: boolean) => void;
  readonly handleAddClick: () => void;
  readonly handleTest: (connectionId: string) => () => void;
  readonly handleRemove: (connectionId: string) => () => void;
  readonly handlePollNow: (sourceId: string) => () => void;
};

export const useConnectionKindCard = (workspaceId: string): ConnectionKindCardModel => {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Readonly<Record<string, TestOutcome>>>({});

  const test = async (connectionId: string): Promise<void> => {
    setBusyAction(`test:${connectionId}`);
    const result = await apiClient.POST("/api/w/{workspaceId}/connections/{connectionId}/test", { params: { path: { workspaceId, connectionId } } });
    setBusyAction(null);
    const outcome = result.data ?? { isWorking: false, message: describeFailure(result) ?? "The test could not run." };
    setOutcomes({ ...outcomes, [connectionId]: outcome });
  };

  const remove = async (connectionId: string): Promise<void> => {
    const result = await apiClient.DELETE("/api/w/{workspaceId}/connections/{connectionId}", { params: { path: { workspaceId, connectionId } } });
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
    }
    await router.invalidate();
  };

  const pollNow = async (sourceId: string): Promise<void> => {
    setBusyAction(`poll:${sourceId}`);
    const result = await apiClient.POST("/api/w/{workspaceId}/trigger-sources/{sourceId}/poll", { params: { path: { workspaceId, sourceId } } });
    setBusyAction(null);
    const failure = describeFailure(result) ?? result.data?.lastError ?? null;
    showToast(failure === null ? { tone: "success", message: `Polled ${sourceId}: ${String(result.data?.lastSignalCount ?? 0)} new signals.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    isAdding,
    busyAction,
    outcomes,
    handleAddOpenChange: setIsAdding,
    handleAddClick: () => setIsAdding(true),
    handleTest: (connectionId) => () => void test(connectionId),
    handleRemove: (connectionId) => () => void remove(connectionId),
    handlePollNow: (sourceId) => () => void pollNow(sourceId),
  };
};

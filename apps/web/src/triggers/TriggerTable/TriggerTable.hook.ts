import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import type { Trigger } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { FIRING_MESSAGES } from "../triggers.constants.ts";

export type TriggerTableModel = {
  readonly busyTriggerId: string | null;
  readonly handleEnabledToggle: (trigger: Trigger) => () => void;
  readonly handleFireClick: (trigger: Trigger) => () => void;
  readonly handleEditClick: (trigger: Trigger) => () => void;
  readonly handleDeleteClick: (trigger: Trigger) => () => void;
};

export const useTriggerTable = (workspaceId: string, onEdit: (trigger: Trigger) => void): TriggerTableModel => {
  const router = useRouter();
  const [busyTriggerId, setBusyTriggerId] = useState<string | null>(null);

  const act = async (trigger: Trigger, request: () => Promise<{ readonly response: Response; readonly error?: unknown }>, message: string): Promise<void> => {
    setBusyTriggerId(trigger.id);
    const result = await request();
    setBusyTriggerId(null);
    const failure = result.response.ok ? null : `Could not change ${trigger.name}.`;
    showToast(failure === null ? { tone: "success", message } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  const path = (trigger: Trigger) => ({ params: { path: { workspaceId, triggerId: trigger.id } } });

  const fire = async (trigger: Trigger): Promise<void> => {
    setBusyTriggerId(trigger.id);
    const result = await apiClient.POST("/api/w/{workspaceId}/triggers/{triggerId}/fire", path(trigger));
    setBusyTriggerId(null);
    const failure = describeFailure(result);
    const outcome = result.data?.outcome ?? "failed";
    const detail = result.data?.message ?? failure;
    showToast({ tone: outcome === "failed" ? "danger" : "success", message: `${trigger.name} ${FIRING_MESSAGES[outcome]}${detail === null ? "." : `: ${detail}`}` });
    await router.invalidate();
  };

  return {
    busyTriggerId,
    handleEnabledToggle: (trigger) => () =>
      void act(trigger, () => apiClient.PATCH("/api/w/{workspaceId}/triggers/{triggerId}", { ...path(trigger), body: { isEnabled: !trigger.isEnabled } }), `${trigger.name} is ${trigger.isEnabled ? "off" : "on"}.`),
    handleFireClick: (trigger) => () => void fire(trigger),
    handleEditClick: (trigger) => () => onEdit(trigger),
    handleDeleteClick: (trigger) => () => void act(trigger, () => apiClient.DELETE("/api/w/{workspaceId}/triggers/{triggerId}", path(trigger)), `Deleted ${trigger.name}.`),
  };
};

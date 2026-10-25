import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { ChangeConversationSettingsRequest, ConversationSettings } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { AGENT_OWN_VALUE } from "./settingsPicker.constants.ts";

/** Whose conversation the composer changes: the workspace's Home conversation or one run's. */
export type SettingsTarget = { readonly kind: "home"; readonly workspaceId: string } | { readonly kind: "run"; readonly workspaceId: string; readonly runId: string };

export type SettingsPickerModel = {
  readonly isBusy: boolean;
  readonly handleModelChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleEffortChange: (event: ChangeEvent<HTMLSelectElement>) => void;
};

const toEffort = (value: string): ChangeConversationSettingsRequest["effort"] => {
  switch (value) {
    case "low":
    case "medium":
    case "high":
      return value;
    default:
      return null;
  }
};

const putSettings = async (target: SettingsTarget, body: ChangeConversationSettingsRequest): Promise<string | null> => {
  if (target.kind === "home") return describeFailure(await apiClient.PUT("/api/w/{workspaceId}/home/settings", { params: { path: { workspaceId: target.workspaceId } }, body }));

  const path = { workspaceId: target.workspaceId, runId: target.runId };
  return describeFailure(await apiClient.PUT("/api/w/{workspaceId}/runs/{runId}/settings", { params: { path }, body }));
};

/** D78: each change applies to the conversation's next model calls and leaves a chip in its transcript. */
export const useSettingsPicker = (target: SettingsTarget, settings: ConversationSettings): SettingsPickerModel => {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);

  const change = async (body: ChangeConversationSettingsRequest): Promise<void> => {
    setIsBusy(true);
    const failure = await putSettings(target, body);
    setIsBusy(false);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
    }
    await router.invalidate();
  };

  return {
    isBusy,
    handleModelChange: (event) => void change({ model: event.target.value === AGENT_OWN_VALUE ? null : event.target.value, effort: settings.effort }),
    handleEffortChange: (event) => void change({ model: settings.model, effort: toEffort(event.target.value) }),
  };
};

import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { ModelTierSetting } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

type Tier = ModelTierSetting["tier"];

export type TierTableModel = {
  readonly selectedFor: (setting: ModelTierSetting) => string;
  readonly busyTier: Tier | null;
  readonly handleModelChange: (tier: Tier) => (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleSaveClick: (tier: Tier) => () => void;
};

export const useTierTable = (workspaceId: string): TierTableModel => {
  const router = useRouter();
  const [choices, setChoices] = useState<Readonly<Partial<Record<Tier, string>>>>({});
  const [busyTier, setBusyTier] = useState<Tier | null>(null);

  const save = async (tier: Tier): Promise<void> => {
    const model = choices[tier];
    if (model === undefined) return;

    setBusyTier(tier);
    const result = await apiClient.PUT("/api/w/{workspaceId}/models/tiers/{tier}", { params: { path: { workspaceId, tier } }, body: { model } });
    setBusyTier(null);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `The ${tier} tier now uses ${model}.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    selectedFor: (setting) => choices[setting.tier] ?? setting.effectiveModel ?? "",
    busyTier,
    handleModelChange: (tier) => (event) => setChoices({ ...choices, [tier]: event.target.value }),
    handleSaveClick: (tier) => () => void save(tier),
  };
};

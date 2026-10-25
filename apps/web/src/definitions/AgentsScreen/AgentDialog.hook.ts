import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { AgentPreset } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { AGENT_TIERS, THINKING_LEVELS } from "../definitions.constants.ts";

export type AgentForm = {
  readonly name: string;
  readonly model: string;
  readonly tier: (typeof AGENT_TIERS)[number];
  readonly thinkingLevel: AgentPreset["thinkingLevel"];
  readonly skills: readonly string[];
  readonly instructions: string;
};

export type AgentDialogModel = {
  readonly form: AgentForm;
  readonly isBusy: boolean;
  readonly skillToAdd: string;
  readonly handleTextChange: (
    field: "name" | "model" | "instructions",
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  readonly handleTierChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleThinkingChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleSkillToAddChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleSkillAdd: () => void;
  readonly handleSkillRemove: (skill: string) => () => void;
  readonly handleSave: () => void;
};

const toForm = (agent: AgentPreset): AgentForm => ({
  name: agent.name,
  model: agent.model,
  tier: agent.tier ?? "",
  thinkingLevel: agent.thinkingLevel,
  skills: agent.skills,
  instructions: agent.instructions,
});

export const useAgentDialog = (
  workspaceId: string,
  agent: AgentPreset,
  onSaved: () => void,
): AgentDialogModel => {
  const router = useRouter();
  const [form, setForm] = useState(() => toForm(agent));
  const [isBusy, setIsBusy] = useState(false);
  const [skillToAdd, setSkillToAdd] = useState("");

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const { tier, ...rest } = form;
    const body = {
      ...rest,
      id: agent.id,
      skills: [...form.skills],
      ...(tier === "" ? {} : { tier }),
    };
    const result = await apiClient.PUT("/api/w/{workspaceId}/agents/{agentId}", {
      params: { path: { workspaceId, agentId: agent.id } },
      body,
    });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(
      failure === null
        ? {
            tone: "success",
            message: `Saved ${agent.id} in the workspace package.`,
          }
        : { tone: "danger", message: failure },
    );
    if (failure === null) {
      onSaved();
    }
    await router.invalidate();
  };

  return {
    form,
    isBusy,
    skillToAdd,
    handleTextChange: (field) => (event) => setForm({ ...form, [field]: event.target.value }),
    handleTierChange: (event) =>
      setForm({
        ...form,
        tier: AGENT_TIERS.find((tier) => tier === event.target.value) ?? form.tier,
      }),
    handleThinkingChange: (event) =>
      setForm({
        ...form,
        thinkingLevel:
          THINKING_LEVELS.find((level) => level === event.target.value) ?? form.thinkingLevel,
      }),
    handleSkillToAddChange: (event) => setSkillToAdd(event.target.value),
    handleSkillAdd: () => {
      if (skillToAdd.length === 0) return;
      setForm({ ...form, skills: [...new Set([...form.skills, skillToAdd])] });
      setSkillToAdd("");
    },
    handleSkillRemove: (skill) => () =>
      setForm({
        ...form,
        skills: form.skills.filter((existing) => existing !== skill),
      }),
    handleSave: () => void save(),
  };
};

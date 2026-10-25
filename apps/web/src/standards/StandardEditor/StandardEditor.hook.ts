import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Standard } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { AUTONOMY_SEGMENTS } from "#web/autonomy/autonomy.constants.ts";
import { toAutonomyLevel } from "#web/autonomy/toAutonomyLevel.ts";
import { toReviewMode, toSaveStandardRequest, toStandardForm, type StandardForm, type StandardTextField } from "../standardForm.ts";
import { EDITOR_TABS, type EditorTab } from "../standards.constants.ts";

type TextControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export type StandardEditorModel = {
  readonly form: StandardForm;
  readonly isBusy: boolean;
  readonly activeTab: EditorTab;
  readonly capabilityToAdd: string;
  readonly skillToAdd: string;
  readonly handleTextChange: (field: StandardTextField) => (event: ChangeEvent<TextControl>) => void;
  readonly handleReviewChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleAutonomySelect: (value: string) => () => void;
  readonly handleCapabilityToAddChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleCapabilityAddClick: () => void;
  readonly handleCapabilityRemove: (capabilityId: string) => () => void;
  readonly handleSkillToAddChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleSkillAddClick: () => void;
  readonly handleSkillRemove: (skill: string) => () => void;
  readonly handleTabSelect: (tabId: string) => () => void;
  readonly handleSaveClick: () => void;
  /** A rung above the saved one, waiting for the person to confirm it (D55). */
  readonly pendingAutonomy: StandardForm["autonomy"] | null;
  readonly handleRaiseConfirm: () => void;
  readonly handleRaiseCancel: () => void;
};

const rungOf = (autonomy: string): number => AUTONOMY_SEGMENTS.findIndex((segment) => segment.value === autonomy);

export const useStandardEditor = (workspaceId: string, standard: Standard): StandardEditorModel => {
  const router = useRouter();
  const [form, setForm] = useState<StandardForm>(() => toStandardForm(standard));
  const [isBusy, setIsBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("criteria");
  const [capabilityToAdd, setCapabilityToAdd] = useState("");
  const [skillToAdd, setSkillToAdd] = useState("");
  const [pendingAutonomy, setPendingAutonomy] = useState<StandardForm["autonomy"] | null>(null);
  const change = (update: Partial<StandardForm>): void => setForm((previousForm) => ({ ...previousForm, ...update }));

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, standardId: standard.id } };
    const result = await apiClient.PUT("/api/w/{workspaceId}/standards/{standardId}", { params, body: toSaveStandardRequest(standard.id, form) });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Saved ${standard.id} and committed it to the workspace package.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  const addCapability = (): void => {
    if (capabilityToAdd.length === 0) return;
    change({ capabilities: [...form.capabilities.filter((existing) => existing !== capabilityToAdd), capabilityToAdd] });
    setCapabilityToAdd("");
  };

  const addSkill = (): void => {
    if (skillToAdd.length === 0) return;
    change({ skills: [...form.skills.filter((existing) => existing !== skillToAdd), skillToAdd] });
    setSkillToAdd("");
  };

  return {
    form,
    isBusy,
    activeTab,
    capabilityToAdd,
    skillToAdd,
    handleTextChange: (field) => (event) => {
      const { value } = event.target;
      setForm((previousForm) => ({ ...previousForm, [field]: value }));
    },
    handleReviewChange: (event) => change({ review: toReviewMode(event.target.value) ?? form.review }),
    handleAutonomySelect: (value) => () => {
      const autonomy = toAutonomyLevel(value) ?? form.autonomy;
      if (rungOf(autonomy) > rungOf(standard.autonomy)) {
        setPendingAutonomy(autonomy);
        return;
      }
      change({ autonomy });
    },
    pendingAutonomy,
    handleRaiseConfirm: () => {
      if (pendingAutonomy !== null) {
        change({ autonomy: pendingAutonomy });
      }
      setPendingAutonomy(null);
    },
    handleRaiseCancel: () => setPendingAutonomy(null),
    handleCapabilityToAddChange: (event) => setCapabilityToAdd(event.target.value),
    handleCapabilityAddClick: addCapability,
    handleCapabilityRemove: (capabilityId) => () => change({ capabilities: form.capabilities.filter((existing) => existing !== capabilityId) }),
    handleSkillToAddChange: (event) => setSkillToAdd(event.target.value),
    handleSkillAddClick: addSkill,
    handleSkillRemove: (skill) => () => change({ skills: form.skills.filter((existing) => existing !== skill) }),
    handleTabSelect: (tabId) => () => setActiveTab(EDITOR_TABS.find((tab) => tab.id === tabId)?.id ?? "criteria"),
    handleSaveClick: () => void save(),
  };
};

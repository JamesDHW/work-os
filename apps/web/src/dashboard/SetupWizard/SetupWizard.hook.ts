import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import type { Project } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { DAILY_BRIEF_TRIGGER, PR_REVIEW_TRIGGER, WIZARD_STEPS, type WizardStepId } from "../dashboard.constants.ts";

export type SetupWizardModel = {
  readonly stepId: WizardStepId;
  readonly isCreatingTrigger: boolean;
  readonly handleStepSelect: (stepId: WizardStepId) => () => void;
  readonly handleNextClick: () => void;
  readonly handleBackClick: () => void;
  readonly handleFinishClick: () => void;
  readonly handleRunClick: (standardId: string) => () => void;
  readonly handleReviewTriggerClick: (project: Project) => () => void;
  readonly handleBriefTriggerClick: (project: Project) => () => void;
};

const stepAfter = (stepId: WizardStepId, offset: number): WizardStepId => {
  const index = WIZARD_STEPS.findIndex((step) => step.id === stepId);
  return WIZARD_STEPS[Math.min(Math.max(index + offset, 0), WIZARD_STEPS.length - 1)]?.id ?? stepId;
};

export const useSetupWizard = (workspaceId: string, firstOpenStep: WizardStepId): SetupWizardModel => {
  const navigate = useNavigate();
  const router = useRouter();
  const [stepId, setStepId] = useState<WizardStepId>(firstOpenStep);
  const [isCreatingTrigger, setIsCreatingTrigger] = useState(false);

  const createReviewTrigger = async (project: Project): Promise<void> => {
    setIsCreatingTrigger(true);
    const body = {
      name: PR_REVIEW_TRIGGER.name,
      standardId: PR_REVIEW_TRIGGER.standardId,
      projectId: project.id,
      autonomy: "draft" as const,
      promptTemplate: PR_REVIEW_TRIGGER.promptTemplate,
      when: { kind: "event" as const, source: "github", signalKinds: [PR_REVIEW_TRIGGER.signalKind], filters: [] },
      isEnabled: true,
    };
    const result = await apiClient.POST("/api/w/{workspaceId}/triggers", { params: { path: { workspaceId } }, body });
    setIsCreatingTrigger(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Created "${PR_REVIEW_TRIGGER.name}" for ${project.name}. Set github.repository on the project page.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  const createBriefTrigger = async (project: Project): Promise<void> => {
    setIsCreatingTrigger(true);
    const body = {
      name: DAILY_BRIEF_TRIGGER.name,
      standardId: DAILY_BRIEF_TRIGGER.standardId,
      projectId: project.id,
      autonomy: "supervised" as const,
      promptTemplate: DAILY_BRIEF_TRIGGER.promptTemplate,
      when: { kind: "schedule" as const, cron: DAILY_BRIEF_TRIGGER.cron },
      isEnabled: true,
    };
    const result = await apiClient.POST("/api/w/{workspaceId}/triggers", { params: { path: { workspaceId } }, body });
    setIsCreatingTrigger(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `The daily brief will run at 08:00 on weekdays. Change it on the Triggers page.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    stepId,
    isCreatingTrigger,
    handleStepSelect: (selected) => () => setStepId(selected),
    handleNextClick: () => setStepId(stepAfter(stepId, 1)),
    handleBackClick: () => setStepId(stepAfter(stepId, -1)),
    handleFinishClick: () => void navigate({ to: "/w/$workspaceId", params: { workspaceId } }),
    handleRunClick: (standardId) => () => void navigate({ to: "/w/$workspaceId/runs", params: { workspaceId }, search: { start: standardId } }),
    handleReviewTriggerClick: (project) => () => void createReviewTrigger(project),
    handleBriefTriggerClick: (project) => () => void createBriefTrigger(project),
  };
};

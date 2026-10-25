import { useNavigate } from "@tanstack/react-router";
import { useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type StartRunDialogModel = {
  readonly isOpen: boolean;
  readonly projectId: string;
  readonly standardId: string;
  readonly prompt: string;
  readonly errorMessage: string | null;
  readonly isBusy: boolean;
  readonly handleOpenChange: (isOpen: boolean) => void;
  readonly handleProjectChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleStandardChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handlePromptChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handlePromptKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  readonly handleSubmit: (event: FormEvent) => Promise<void>;
};

export type StartRunDefaults = {
  readonly projectId: string;
  readonly standardId: string;
  readonly isOpen: boolean;
};

export const useStartRunDialog = (workspaceId: string, defaults: StartRunDefaults): StartRunDialogModel => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(defaults.isOpen);
  const [projectId, setProjectId] = useState(defaults.projectId);
  const [standardId, setStandardId] = useState(defaults.standardId);
  const [prompt, setPrompt] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const canStart = !isBusy && projectId.length > 0 && standardId.length > 0;

  const startRun = async (): Promise<void> => {
    if (!canStart) return;
    setIsBusy(true);
    const result = await apiClient.POST("/api/w/{workspaceId}/runs", { params: { path: { workspaceId } }, body: { projectId, standardId, prompt } });
    setIsBusy(false);
    if (result.data === undefined) {
      const failure = describeFailure(result) ?? "The run did not start.";
      setErrorMessage(failure);
      showToast({ tone: "danger", message: failure });
      return;
    }
    setIsOpen(false);
    setPrompt("");
    await navigate({ to: "/w/$workspaceId/runs/$runId", params: { workspaceId, runId: result.data.id } });
  };

  const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    const isSubmitKey = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
    if (!isSubmitKey) return;

    event.preventDefault();
    void startRun();
  };

  const handleSubmit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    await startRun();
  };

  return {
    isOpen,
    projectId,
    standardId,
    prompt,
    errorMessage,
    isBusy,
    handleOpenChange: setIsOpen,
    handleProjectChange: (event) => setProjectId(event.target.value),
    handleStandardChange: (event) => setStandardId(event.target.value),
    handlePromptChange: (event) => setPrompt(event.target.value),
    handlePromptKeyDown,
    handleSubmit,
  };
};

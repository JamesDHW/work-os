import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";

export type ProjectFileEditorModel = {
  readonly text: string;
  readonly failure: string | null;
  readonly isBusy: boolean;
  readonly isChanged: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleSave: () => void;
};

/** PROJECT.md as text (D74). The server validates it before committing, and says which field does not fit. */
export const useProjectFileEditor = (workspaceId: string, projectId: string, savedText: string): ProjectFileEditorModel => {
  const router = useRouter();
  const [text, setText] = useState(savedText);
  const [failure, setFailure] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const result = await apiClient.PUT("/api/w/{workspaceId}/projects/{projectId}/file", { params: { path: { workspaceId, projectId } }, body: { text } });
    setIsBusy(false);
    const problem = describeFailure(result);
    setFailure(problem);
    if (problem !== null) return;
    showToast({ tone: "success", message: "Saved PROJECT.md." });
    await router.invalidate();
  };

  return {
    text,
    failure,
    isBusy,
    isChanged: text !== savedText,
    handleTextChange: (event) => setText(event.target.value),
    handleSave: () => void save(),
  };
};

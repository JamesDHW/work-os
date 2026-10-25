import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type MessageMode = "followUp" | "steer";

export type MessageBoxModel = {
  readonly text: string;
  readonly mode: MessageMode;
  readonly isBusy: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleModeSelect: (mode: string) => () => void;
  readonly handleSend: () => void;
};

export const useMessageBox = (workspaceId: string, runId: string): MessageBoxModel => {
  const router = useRouter();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<MessageMode>("followUp");
  const [isBusy, setIsBusy] = useState(false);

  const send = async (): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, runId } };
    const result = await apiClient.POST("/api/w/{workspaceId}/runs/{runId}/messages", { params, body: { text, mode } });
    setIsBusy(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
      return;
    }
    setText("");
    await router.invalidate();
  };

  return {
    text,
    mode,
    isBusy,
    handleTextChange: (event) => setText(event.target.value),
    handleModeSelect: (selected) => () => setMode(selected === "steer" ? "steer" : "followUp"),
    handleSend: () => void send(),
  };
};

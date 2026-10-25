import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { appendTranscript } from "#web/models/VoiceInput/appendTranscript.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";

export type MessageMode = "followUp" | "steer";

export type MessageBoxModel = {
  readonly text: string;
  readonly mode: MessageMode;
  readonly isBusy: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Dictated text from the microphone (D78), added after what is typed. */
  readonly handleTranscript: (heard: string) => void;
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
    handleTranscript: (heard) => setText((typed) => appendTranscript(typed, heard)),
    handleModeSelect: (selected) => () => setMode(selected === "steer" ? "steer" : "followUp"),
    handleSend: () => void send(),
  };
};

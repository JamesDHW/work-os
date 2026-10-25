import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";

export type HomeChatModel = {
  readonly text: string;
  readonly isBusy: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleSend: () => void;
};

export const useHomeChat = (workspaceId: string, scopeProjectId: string | null): HomeChatModel => {
  const router = useRouter();
  const [text, setText] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const send = async (): Promise<void> => {
    setIsBusy(true);
    const result = await apiClient.POST("/api/w/{workspaceId}/home/messages", { params: { path: { workspaceId } }, body: { text, ...(scopeProjectId === null ? {} : { projectId: scopeProjectId }) } });
    setIsBusy(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
      return;
    }
    setText("");
    await router.invalidate({ filter: (match) => match.routeId === "/w/$workspaceId/" });
  };

  return { text, isBusy, handleTextChange: (event) => setText(event.target.value), handleSend: () => void send() };
};

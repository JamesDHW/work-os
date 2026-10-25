import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent, type KeyboardEvent } from "react";

import type { InboxAnswer, InboxItem } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { initialEditedFields } from "./initialEditedFields.ts";
import { useInboxShortcuts } from "./useInboxShortcuts.ts";

export type ApprovalDuration = Extract<InboxAnswer, { readonly kind: "approve" }>["duration"];

export type InboxItemPanelModel = {
  readonly replyText: string;
  readonly selectedOption: string | null;
  readonly canSendReply: boolean;
  readonly editedFields: Readonly<Record<string, string>>;
  readonly isBusy: boolean;
  readonly handleReplyChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleFieldChange: (field: string) => (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleReplyKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  readonly handleReplyClick: () => void;
  readonly handleOptionClick: (option: string) => () => void;
  readonly handleApproveClick: (duration: ApprovalDuration) => () => void;
  readonly handleRejectClick: () => void;
  readonly handleAcceptClick: () => void;
  readonly handleRequestRevisionClick: () => void;
  readonly handleAcknowledgeClick: () => void;
  readonly handleDismissClick: () => void;
};

export const useInboxItemPanel = (workspaceId: string, inboxItem: InboxItem, hasShortcuts: boolean): InboxItemPanelModel => {
  const router = useRouter();
  const [replyText, setReplyText] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [editedFields, setEditedFields] = useState<Readonly<Record<string, string>>>(() => initialEditedFields(inboxItem));
  const [isBusy, setIsBusy] = useState(false);
  const canSendReply = !isBusy && replyText.trim().length > 0;

  const submitAnswer = async (answer: InboxAnswer): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, inboxItemId: inboxItem.id } };
    const result = await apiClient.POST("/api/w/{workspaceId}/inbox/{inboxItemId}/answer", { params, body: { answer } });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Answered "${inboxItem.title}".` } : { tone: "danger", message: failure });
    await router.invalidate();
  };
  const answer = (value: InboxAnswer) => (): void => void submitAnswer(value);
  const dismiss = async (): Promise<void> => {
    setIsBusy(true);
    const result = await apiClient.POST("/api/w/{workspaceId}/inbox/{inboxItemId}/dismiss", { params: { path: { workspaceId, inboxItemId: inboxItem.id } } });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Dismissed "${inboxItem.title}".` } : { tone: "danger", message: failure });
    await router.invalidate();
  };
  const approveOnce = answer({ kind: "approve", duration: "once", editedArguments: editedFields });
  const reject = answer({ kind: "reject", reason: replyText });
  const accept = answer({ kind: "accept" });
  useInboxShortcuts(hasShortcuts && inboxItem.status === "open", { approve: inboxItem.payload.kind === "review" ? accept : approveOnce, reject });

  return {
    replyText,
    selectedOption,
    canSendReply,
    editedFields,
    isBusy,
    handleReplyChange: (event) => setReplyText(event.target.value),
    handleFieldChange: (field) => (event) => {
      const { value } = event.target;
      setEditedFields((previousFields) => ({ ...previousFields, [field]: value }));
    },
    handleReplyKeyDown: (event) => {
      const isSendKey = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
      if (!isSendKey) return;
      event.preventDefault();
      if (canSendReply) {
        answer({ kind: "reply", text: replyText.trim() })();
      }
    },
    handleReplyClick: answer({ kind: "reply", text: replyText.trim() }),
    handleOptionClick: (option) => () => {
      setSelectedOption(option);
      setReplyText(option);
    },
    handleApproveClick: (duration) => answer({ kind: "approve", duration, editedArguments: editedFields }),
    handleRejectClick: reject,
    handleAcceptClick: accept,
    handleRequestRevisionClick: answer({ kind: "requestRevision", comment: replyText }),
    handleAcknowledgeClick: answer({ kind: "acknowledge" }),
    handleDismissClick: () => void dismiss(),
  };
};

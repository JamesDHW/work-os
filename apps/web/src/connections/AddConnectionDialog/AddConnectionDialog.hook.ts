import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { ConnectionKind } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";

export type AddConnectionModel = {
  readonly label: string;
  readonly fields: Readonly<Record<string, string>>;
  readonly errorMessage: string | null;
  readonly isBusy: boolean;
  readonly canAdd: boolean;
  readonly handleLabelChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleFieldChange: (name: string) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  readonly handleAdd: () => void;
};

export const useAddConnection = (workspaceId: string, kind: ConnectionKind, onAdded: () => void): AddConnectionModel => {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [fields, setFields] = useState<Readonly<Record<string, string>>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const add = async (): Promise<void> => {
    setIsBusy(true);
    const body = { kind: kind.kind, label: label.trim(), fields };
    const result = await apiClient.POST("/api/w/{workspaceId}/connections", { params: { path: { workspaceId } }, body });
    setIsBusy(false);
    const failure = describeFailure(result);
    setErrorMessage(failure);
    if (failure !== null) return;

    showToast({ tone: "success", message: `Added ${body.label}. Test it to check the credential.` });
    onAdded();
    await router.invalidate();
  };

  const hasRequiredFields = kind.fields.every((field) => field.isOptional || (fields[field.name] ?? "").trim().length > 0);

  return {
    label,
    fields,
    errorMessage,
    isBusy,
    canAdd: !isBusy && label.trim().length > 0 && hasRequiredFields,
    handleLabelChange: (event) => setLabel(event.target.value),
    handleFieldChange: (name) => (event) => setFields({ ...fields, [name]: event.target.value }),
    handleAdd: () => void add(),
  };
};

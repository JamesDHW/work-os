import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";

export type NewWorkspaceDialogModel = {
  readonly name: string;
  readonly failure: string | null;
  readonly isBusy: boolean;
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleSubmit: (event: FormEvent) => void;
};

/** D76: a new workspace starts with the model tiers of the one it was created from, then opens on its Home. */
export const useNewWorkspaceDialog = (fromWorkspaceId: string, onCreated: () => void): NewWorkspaceDialogModel => {
  const navigate = useNavigate();
  const router = useRouter();
  const [name, setName] = useState("");
  const [failure, setFailure] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const create = async (): Promise<void> => {
    if (name.trim().length === 0) return;
    setIsBusy(true);
    const result = await apiClient.POST("/api/workspaces", { body: { name: name.trim(), fromWorkspaceId } });
    setIsBusy(false);
    if (result.data === undefined) {
      setFailure(describeFailure(result));
      return;
    }
    onCreated();
    setName("");
    await router.invalidate();
    await navigate({ to: "/w/$workspaceId", params: { workspaceId: result.data.id }, search: {} });
  };

  return {
    name,
    failure,
    isBusy,
    handleNameChange: (event) => setName(event.target.value),
    handleSubmit: (event) => {
      event.preventDefault();
      void create();
    },
  };
};

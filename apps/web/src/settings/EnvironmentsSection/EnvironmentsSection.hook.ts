import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Environment } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { ENVIRONMENT_ID_PATTERN, NEW_ENVIRONMENT_DEVCONTAINER } from "./environments.constants.ts";

export type EnvironmentsSectionModel = {
  readonly selected: Environment | undefined;
  readonly newId: string;
  readonly isNewIdValid: boolean;
  readonly isCreating: boolean;
  readonly handleSelect: (environmentId: string) => () => void;
  readonly handleNewIdChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleCreate: () => void;
};

const isFreeId = (environments: readonly Environment[], id: string): boolean => ENVIRONMENT_ID_PATTERN.test(id) && environments.every((environment) => environment.id !== id);

export const useEnvironmentsSection = (workspaceId: string, environments: readonly Environment[]): EnvironmentsSectionModel => {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(environments[0]?.id ?? "");
  const [newId, setNewId] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const create = async (): Promise<void> => {
    setIsCreating(true);
    const params = { path: { workspaceId, environmentId: newId } };
    const result = await apiClient.PUT("/api/w/{workspaceId}/environments/{environmentId}", { params, body: { devcontainer: NEW_ENVIRONMENT_DEVCONTAINER } });
    setIsCreating(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
      return;
    }
    setSelectedId(newId);
    setNewId("");
    await router.invalidate();
  };

  return {
    selected: environments.find((environment) => environment.id === selectedId) ?? environments[0],
    newId,
    isNewIdValid: isFreeId(environments, newId),
    isCreating,
    handleSelect: (environmentId) => () => setSelectedId(environmentId),
    handleNewIdChange: (event) => setNewId(event.target.value.trim()),
    handleCreate: () => void create(),
  };
};

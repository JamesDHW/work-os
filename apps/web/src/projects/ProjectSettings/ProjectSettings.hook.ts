import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Project } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { GITHUB_REPOSITORY_SETTING } from "../projects.constants.ts";

export type ProjectSettingsModel = {
  readonly repository: string;
  readonly isBusy: boolean;
  readonly isChanged: boolean;
  readonly handleRepositoryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleSave: () => void;
};

export const useProjectSettings = (workspaceId: string, project: Project): ProjectSettingsModel => {
  const router = useRouter();
  const saved = project.settings[GITHUB_REPOSITORY_SETTING] ?? "";
  const [repository, setRepository] = useState(saved);
  const [isBusy, setIsBusy] = useState(false);

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, projectId: project.id } };
    const result = await apiClient.PATCH("/api/w/{workspaceId}/projects/{projectId}/settings", { params, body: { settings: { [GITHUB_REPOSITORY_SETTING]: repository.trim() } } });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: "Saved the project's settings." } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    repository,
    isBusy,
    isChanged: repository.trim() !== saved,
    handleRepositoryChange: (event) => setRepository(event.target.value),
    handleSave: () => void save(),
  };
};

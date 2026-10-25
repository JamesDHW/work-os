import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { setThemeMode, useThemeMode, type ThemeMode } from "#web/ui/theme.state.ts";

export type GeneralSectionModel = {
  readonly themeMode: ThemeMode;
  readonly name: string;
  readonly isRenaming: boolean;
  readonly isNameChanged: boolean;
  readonly handleThemeSelect: (value: string) => () => void;
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleRename: () => void;
};

const toThemeMode = (value: string): ThemeMode => (value === "light" ? "light" : "dark");

export const useGeneralSection = (workspaceId: string, workspaceName: string): GeneralSectionModel => {
  const router = useRouter();
  const themeMode = useThemeMode();
  const [name, setName] = useState(workspaceName);
  const [isRenaming, setIsRenaming] = useState(false);

  const rename = async (): Promise<void> => {
    setIsRenaming(true);
    const result = await apiClient.PATCH("/api/workspaces/{workspaceId}", { params: { path: { workspaceId } }, body: { name: name.trim() } });
    setIsRenaming(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Renamed the workspace to ${name.trim()}.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    themeMode,
    name,
    isRenaming,
    isNameChanged: name.trim().length > 0 && name.trim() !== workspaceName,
    handleThemeSelect: (value) => () => setThemeMode(toThemeMode(value)),
    handleNameChange: (event) => setName(event.target.value),
    handleRename: () => void rename(),
  };
};

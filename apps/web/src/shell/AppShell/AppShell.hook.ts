import { useNavigate } from "@tanstack/react-router";
import { useRef, useState, type RefObject } from "react";

import { apiClient } from "../../api/client.ts";
import { readThemeMode, setThemeMode, type ThemeMode } from "../../ui/theme.ts";
import { useScrollToTopOnNavigation } from "../useScrollToTopOnNavigation.ts";
import { useServerEvents } from "../useServerEvents.ts";

export type AppShellModel = {
  readonly themeMode: ThemeMode;
  readonly mainRef: RefObject<HTMLElement | null>;
  readonly handleThemeClick: () => void;
  readonly handleSignOutClick: () => Promise<void>;
};

export const useAppShell = (workspaceId: string): AppShellModel => {
  const navigate = useNavigate();
  const [themeMode, setThemeModeState] = useState<ThemeMode>(readThemeMode);
  const mainRef = useRef<HTMLElement>(null);
  useServerEvents(workspaceId);
  useScrollToTopOnNavigation(mainRef);

  const handleThemeClick = (): void => {
    const nextMode = themeMode === "dark" ? "light" : "dark";
    setThemeMode(nextMode);
    setThemeModeState(nextMode);
  };

  const signOut = async (): Promise<void> => {
    await apiClient.DELETE("/api/session");
    await navigate({ to: "/signIn" });
  };

  return { themeMode, mainRef, handleThemeClick, handleSignOutClick: signOut };
};

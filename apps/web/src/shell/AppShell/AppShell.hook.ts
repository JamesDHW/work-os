import { useNavigate } from "@tanstack/react-router";
import { useRef, useState, type RefObject } from "react";

import { apiClient } from "../../api/client.ts";
import type { MenuItem } from "../../ui/Menu/Menu.tsx";
import { readThemeMode, setThemeMode, type ThemeMode } from "../../ui/theme.ts";
import { readStoredFlag, storeFlag } from "../readStoredFlag.ts";
import { SIDE_RAIL_STORAGE_KEY } from "../shell.constants.ts";
import { useGlobalShortcuts } from "../useGlobalShortcuts.ts";
import { useScrollToTopOnNavigation } from "../useScrollToTopOnNavigation.ts";
import { useServerEvents } from "../useServerEvents.ts";

export type AppShellModel = {
  readonly mainRef: RefObject<HTMLElement | null>;
  readonly isRailCollapsed: boolean;
  readonly isPaletteOpen: boolean;
  readonly userEntries: readonly MenuItem[];
  readonly handleRailToggle: () => void;
  readonly handlePaletteOpen: () => void;
  readonly handlePaletteOpenChange: (isOpen: boolean) => void;
};

export const useAppShell = (workspaceId: string): AppShellModel => {
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);
  const [themeMode, setThemeModeState] = useState<ThemeMode>(readThemeMode);
  const [isRailCollapsed, setIsRailCollapsed] = useState(() => readStoredFlag(SIDE_RAIL_STORAGE_KEY));
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const handlePaletteOpen = (): void => setIsPaletteOpen(true);
  useServerEvents(workspaceId);
  useScrollToTopOnNavigation(mainRef);
  useGlobalShortcuts(workspaceId, handlePaletteOpen);

  const toggleTheme = (): void => {
    const nextMode = themeMode === "dark" ? "light" : "dark";
    setThemeMode(nextMode);
    setThemeModeState(nextMode);
  };

  const signOut = async (): Promise<void> => {
    await apiClient.DELETE("/api/session");
    await navigate({ to: "/signIn" });
  };

  const handleRailToggle = (): void => {
    storeFlag(SIDE_RAIL_STORAGE_KEY, !isRailCollapsed);
    setIsRailCollapsed((wasCollapsed) => !wasCollapsed);
  };

  const userEntries: readonly MenuItem[] = [
    { id: "theme", label: themeMode === "dark" ? "Light theme" : "Dark theme", icon: themeMode === "dark" ? "sun" : "moon", onSelect: toggleTheme },
    { id: "signOut", label: "Sign out", icon: "signOut", tone: "danger", onSelect: () => void signOut() },
  ];

  return { mainRef, isRailCollapsed, isPaletteOpen, userEntries, handleRailToggle, handlePaletteOpen, handlePaletteOpenChange: setIsPaletteOpen };
};

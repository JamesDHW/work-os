import { useSyncExternalStore } from "react";

import { THEME_STORAGE_KEY } from "./theme.constants.ts";

export type ThemeMode = "light" | "dark";

const listeners = new Set<() => void>();

export const readThemeMode = (): ThemeMode => (document.documentElement.dataset["theme"] === "light" ? "light" : "dark");

/** Switches the theme for this browser and tells every component showing it. */
export const setThemeMode = (mode: ThemeMode): void => {
  document.documentElement.dataset["theme"] = mode;
  localStorage.setItem(THEME_STORAGE_KEY, mode);
  for (const listener of listeners) {
    listener();
  }
};

const subscribeToTheme = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useThemeMode = (): ThemeMode => useSyncExternalStore(subscribeToTheme, readThemeMode);

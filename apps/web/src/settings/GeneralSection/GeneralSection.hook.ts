import { setThemeMode, useThemeMode, type ThemeMode } from "../../ui/theme.state.ts";

export type GeneralSectionModel = {
  readonly themeMode: ThemeMode;
  readonly handleThemeSelect: (value: string) => () => void;
};

const toThemeMode = (value: string): ThemeMode => (value === "light" ? "light" : "dark");

export const useGeneralSection = (): GeneralSectionModel => {
  const themeMode = useThemeMode();
  const handleThemeSelect = (value: string) => (): void => {
    setThemeMode(toThemeMode(value));
  };
  return { themeMode, handleThemeSelect };
};

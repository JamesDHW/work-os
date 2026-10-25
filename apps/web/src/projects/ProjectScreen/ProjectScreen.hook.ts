import { useState } from "react";

import { PROJECT_TABS, type ProjectTab } from "../projects.constants.ts";

export type ProjectScreenModel = {
  readonly tab: ProjectTab;
  readonly handleTabSelect: (tabId: string) => () => void;
};

export const useProjectScreen = (): ProjectScreenModel => {
  const [tab, setTab] = useState<ProjectTab>("form");

  return {
    tab,
    handleTabSelect: (tabId) => () => setTab(PROJECT_TABS.find((option) => option.id === tabId)?.id ?? "form"),
  };
};

import { useState } from "react";

import { RUN_PANEL_TABS, type RunPanelTab } from "../runs.constants.ts";

export type RunSidePanelModel = {
  readonly activeTab: RunPanelTab;
  readonly handleTabSelect: (tabId: string) => () => void;
};

export const useRunSidePanel = (): RunSidePanelModel => {
  const [activeTab, setActiveTab] = useState<RunPanelTab>("changes");
  return { activeTab, handleTabSelect: (tabId) => () => setActiveTab(RUN_PANEL_TABS.find((tab) => tab.id === tabId)?.id ?? "changes") };
};

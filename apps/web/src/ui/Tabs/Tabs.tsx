import type { FC } from "react";

import { tabCount, tabList, tabRecipe } from "./Tabs.css.ts";

export type TabItem = {
  readonly id: string;
  readonly label: string;
  readonly count?: number | undefined;
};

export type TabsProps = {
  readonly label: string;
  readonly tabs: readonly TabItem[];
  readonly activeId: string;
  readonly onSelect: (tabId: string) => () => void;
};

/** Tab buttons only; the caller renders the active tab's content. */
export const Tabs: FC<TabsProps> = ({ label, tabs, activeId, onSelect }) => (
  <div className={tabList} role="tablist" aria-label={label}>
    {tabs.map((tab) => (
      <button key={tab.id} type="button" role="tab" aria-selected={tab.id === activeId} className={tabRecipe({ isActive: tab.id === activeId })} onClick={onSelect(tab.id)}>
        {tab.label}
        {tab.count === undefined ? null : <span className={tabCount}>{tab.count}</span>}
      </button>
    ))}
  </div>
);

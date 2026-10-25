import type { FC, ReactNode } from "react";

import { paneRecipe, splitPane } from "./SplitPane.css.ts";

export type SplitPaneProps = {
  readonly list: ReactNode;
  readonly detail: ReactNode;
  /** On narrow screens only one pane shows: the detail once something is selected. */
  readonly isDetailOpen: boolean;
};

export const SplitPane: FC<SplitPaneProps> = ({ list, detail, isDetailOpen }) => (
  <div className={splitPane}>
    <div className={paneRecipe({ side: "list", isHiddenWhenNarrow: isDetailOpen })}>{list}</div>
    <div className={paneRecipe({ side: "detail", isHiddenWhenNarrow: !isDetailOpen })}>{detail}</div>
  </div>
);

import type { FC, ReactNode } from "react";

import { sectionCount, sectionLabel } from "./SectionLabel.css.ts";

export type SectionLabelProps = {
  readonly children: ReactNode;
  readonly count?: number;
  readonly action?: ReactNode;
};

export const SectionLabel: FC<SectionLabelProps> = ({ children, count, action }) => (
  <h2 className={sectionLabel}>
    <span>
      {children}
      {count === undefined ? null : <span className={sectionCount}> · {count}</span>}
    </span>
    {action}
  </h2>
);

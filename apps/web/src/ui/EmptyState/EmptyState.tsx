import type { FC, ReactNode } from "react";

import { emptyState } from "./EmptyState.css.ts";

export type EmptyStateProps = {
  readonly children: ReactNode;
  /** One primary action, when there is an obvious next step. */
  readonly action?: ReactNode;
};

/** A quiet, centred sentence. No dashed boxes. */
export const EmptyState: FC<EmptyStateProps> = ({ children, action }) => (
  <div className={emptyState}>
    <span>{children}</span>
    {action}
  </div>
);

import type { FC } from "react";

import { Skeleton } from "../Skeleton/Skeleton.tsx";
import { pendingPage, pendingTitle } from "./PendingPage.css.ts";
import { PENDING_ROWS } from "./pendingPage.constants.ts";

/**
 * What a page shows while its data loads (phase 3 §9): a title bar and rows of a table's height, in the place the page
 * will take, so the content arrives without moving anything.
 */
export const PendingPage: FC = () => (
  <div className={pendingPage} role="status" aria-label="Loading">
    <div className={pendingTitle} />
    <Skeleton rows={PENDING_ROWS} />
  </div>
);

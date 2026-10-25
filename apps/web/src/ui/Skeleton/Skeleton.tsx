import type { FC } from "react";

import { SKELETON_ROW_KEYS } from "./Skeleton.constants.ts";
import { skeletonList, skeletonRow } from "./Skeleton.css.ts";

export type SkeletonProps = {
  readonly rows: number;
};

/** Placeholder rows with the height of real ones, so nothing shifts when the data arrives. */
export const Skeleton: FC<SkeletonProps> = ({ rows }) => (
  <div className={skeletonList} aria-hidden>
    {SKELETON_ROW_KEYS.slice(0, rows).map((rowKey) => (
      <div key={rowKey} className={skeletonRow} />
    ))}
  </div>
);

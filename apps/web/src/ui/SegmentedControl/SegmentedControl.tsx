import type { FC } from "react";

import { segmentedControl, segmentRecipe } from "./SegmentedControl.css.ts";

export type Segment = {
  readonly value: string;
  readonly label: string;
};

export type SegmentedControlProps = {
  readonly label: string;
  readonly segments: readonly Segment[];
  readonly value: string;
  readonly onSelect: (value: string) => () => void;
  readonly isDisabled?: boolean;
};

export const SegmentedControl: FC<SegmentedControlProps> = ({ label, segments, value, onSelect, isDisabled }) => (
  <div className={segmentedControl} role="radiogroup" aria-label={label}>
    {segments.map((segment) => (
      <button
        key={segment.value}
        type="button"
        role="radio"
        aria-checked={segment.value === value}
        disabled={isDisabled ?? false}
        className={segmentRecipe({ isActive: segment.value === value })}
        onClick={onSelect(segment.value)}
      >
        {segment.label}
      </button>
    ))}
  </div>
);

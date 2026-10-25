import type { FC, ReactNode } from "react";

import { keyLabel, keyValue, keyValueEntry, valueRecipe } from "./KeyValue.css.ts";

export type KeyValueEntry = {
  readonly label: string;
  readonly value: ReactNode;
  readonly isMono?: boolean;
};

export type KeyValueProps = {
  readonly entries: readonly KeyValueEntry[];
};

/** A specification list: labels on the left, values on the right. */
export const KeyValue: FC<KeyValueProps> = ({ entries }) => (
  <dl className={keyValue}>
    {entries.map((entry) => (
      <div key={entry.label} className={keyValueEntry}>
        <dt className={keyLabel}>{entry.label}</dt>
        <dd className={valueRecipe({ isMono: entry.isMono ?? false })}>{entry.value}</dd>
      </div>
    ))}
  </dl>
);

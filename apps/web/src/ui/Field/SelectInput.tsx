import type { FC, SelectHTMLAttributes } from "react";

import { compactControl, control } from "./Field.css.ts";

export type SelectInputProps = SelectHTMLAttributes<HTMLSelectElement> & {
  /** Toolbar size: the height of a small button, sized to its text. */
  readonly isCompact?: boolean;
};

export const SelectInput: FC<SelectInputProps> = ({ isCompact, ...selectProps }) => <select {...selectProps} className={isCompact === true ? compactControl : control} />;

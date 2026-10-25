import { useId, type FC, type ReactNode } from "react";

import { field, fieldHint, fieldLabel } from "./Field.css.ts";

export type FieldGroupProps = {
  readonly label: string;
  readonly hint?: string | undefined;
  readonly children: ReactNode;
};

/** A Field for several controls (chips, a segmented control): a labelled group, so no single control takes the label. */
export const FieldGroup: FC<FieldGroupProps> = ({ label, children, hint }) => {
  const labelId = useId();
  return (
    <div className={field} role="group" aria-labelledby={labelId}>
      <span id={labelId} className={fieldLabel}>
        {label}
      </span>
      {children}
      {hint === undefined ? null : <span className={fieldHint}>{hint}</span>}
    </div>
  );
};

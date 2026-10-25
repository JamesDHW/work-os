import type { FC, ReactNode } from "react";

import { cellRecipe } from "./Table.css.ts";

export type TableCellKind = "text" | "primary" | "mono" | "muted" | "numeric" | "shrink";

export type TableCellProps = {
  readonly children: ReactNode;
  readonly kind?: TableCellKind;
  readonly title?: string | undefined;
};

export const TableCell: FC<TableCellProps> = ({ children, kind, title }) => (
  <td className={cellRecipe({ kind })} title={title}>
    {children}
  </td>
);

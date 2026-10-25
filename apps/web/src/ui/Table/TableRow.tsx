import type { FC, ReactNode } from "react";

import { rowRecipe } from "./Table.css.ts";

export type TableRowProps = {
  readonly children: ReactNode;
  /** Opens the row's item. The row's primary cell should also hold a link, for keyboards and screen readers. */
  readonly onOpen?: () => void;
  readonly isSelected?: boolean;
};

export const TableRow: FC<TableRowProps> = ({ children, onOpen, isSelected }) => (
  <tr className={rowRecipe({ isInteractive: onOpen !== undefined, isSelected: isSelected ?? false })} onClick={onOpen}>
    {children}
  </tr>
);

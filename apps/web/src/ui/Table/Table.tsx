import type { FC, ReactNode } from "react";

import { headerCell, table, tableScroll } from "./Table.css.ts";

export type TableColumn = {
  readonly id: string;
  readonly label: string;
};

export type TableProps = {
  readonly columns: readonly TableColumn[];
  readonly label: string;
  readonly children: ReactNode;
};

/** A dense table with a sticky header. Rows are TableRow; cells are TableCell. */
export const Table: FC<TableProps> = ({ columns, label, children }) => (
  <div className={tableScroll}>
    <table className={table} aria-label={label}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.id} className={headerCell} scope="col">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

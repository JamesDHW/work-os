import type { FC } from "react";

import type { Project, Signal } from "../../api/apiTypes.ts";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { SIGNAL_TABLE_COLUMNS } from "../triggers.constants.ts";
import { payloadText } from "./SignalTable.css.ts";

export type SignalTableProps = {
  readonly signals: readonly Signal[];
  readonly projects: readonly Project[];
};

/** What the trigger sources saw, newest first; each row opens its payload. */
export const SignalTable: FC<SignalTableProps> = ({ signals, projects }) => {
  if (signals.length === 0) return <EmptyState>No signals yet. Sources poll the services your connections reach.</EmptyState>;

  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  return (
    <Table label="Signals" columns={SIGNAL_TABLE_COLUMNS}>
      {signals.map((signal) => (
        <TableRow key={signal.id}>
          <TableCell kind="muted">
            <RelativeTime time={signal.seenAt} />
          </TableCell>
          <TableCell kind="mono">{signal.source}</TableCell>
          <TableCell kind="mono">{signal.kind}</TableCell>
          <TableCell kind="primary">
            <details>
              <summary>{signal.url === null ? signal.title : <a href={signal.url} target="_blank" rel="noreferrer">{signal.title}</a>}</summary>
              <pre className={payloadText}>{JSON.stringify(signal.payload, null, 2)}</pre>
            </details>
          </TableCell>
          <TableCell kind="muted">{signal.projectId === null ? "—" : (projectNames.get(signal.projectId) ?? "Unknown project")}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
};

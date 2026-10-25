import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, RunSummary } from "../../api/apiTypes.ts";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { describeRun } from "../describeRun.ts";
import { describeTrigger } from "../describeTrigger.ts";
import { formatTokens } from "../formatTokens.ts";
import { isActiveRun } from "../isActiveRun.ts";
import { runDuration } from "../runDuration.ts";
import { RUN_TABLE_COLUMNS } from "../runs.constants.ts";
import { RunStatusBadge } from "../RunStatusBadge/RunStatusBadge.tsx";
import { runName } from "./RunTable.css.ts";
import { useRunTable } from "./RunTable.hook.ts";

export type RunTableProps = {
  readonly workspaceId: string;
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly emptyText: string;
};

export const RunTable: FC<RunTableProps> = ({ workspaceId, runs, projects, emptyText }) => {
  const model = useRunTable(workspaceId);
  if (runs.length === 0) return <EmptyState>{emptyText}</EmptyState>;

  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  const now = Date.now();
  return (
    <Table label="Runs" columns={RUN_TABLE_COLUMNS}>
      {runs.map((run) => (
        <TableRow key={run.id} onOpen={model.handleRowOpen(run.id)}>
          <TableCell kind="shrink">
            <RunStatusBadge status={run.state.status} isActive={isActiveRun(run)} />
          </TableCell>
          <TableCell kind="primary" title={describeRun(run)}>
            <Link className={runName} to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: run.id }}>
              {describeRun(run)}
            </Link>
          </TableCell>
          <TableCell kind="muted">{projectNames.get(run.projectId) ?? "Unknown project"}</TableCell>
          <TableCell kind="shrink">
            <Chip isMono>{run.standardId}</Chip>
          </TableCell>
          <TableCell kind="muted">{describeTrigger(run.trigger)}</TableCell>
          <TableCell kind="muted">
            <RelativeTime time={run.createdAt} />
          </TableCell>
          <TableCell kind="numeric">{runDuration(run, now)}</TableCell>
          <TableCell kind="numeric">{formatTokens(run.totalTokens)}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
};

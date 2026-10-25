import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, Runner, RunSummary } from "../../api/apiTypes.ts";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { PROJECT_TABLE_COLUMNS } from "../projects.constants.ts";
import { useProjectTable } from "./ProjectTable.hook.ts";

export type ProjectTableProps = {
  readonly workspaceId: string;
  readonly projects: readonly Project[];
  readonly runners: readonly Runner[];
  readonly runs: readonly RunSummary[];
};

export const ProjectTable: FC<ProjectTableProps> = ({ workspaceId, projects, runners, runs }) => {
  const model = useProjectTable(workspaceId);

  return (
    <Table label="Projects" columns={PROJECT_TABLE_COLUMNS}>
      {projects.map((project) => {
        const runner = runners.find((candidate) => candidate.id === project.location.runnerId);
        const projectRuns = runs.filter((run) => run.projectId === project.id);
        const lastRun = projectRuns[0];
        return (
          <TableRow key={project.id} onOpen={model.handleRowOpen(project.id)}>
            <TableCell kind="primary">
              <Link to="/w/$workspaceId/p/$projectId" params={{ workspaceId, projectId: project.id }}>
                {project.name}
              </Link>
            </TableCell>
            <TableCell kind="shrink">
              <StatusBadge tone={runner?.isOnline === true ? "success" : "neutral"} label={runner?.name ?? "Unknown machine"} />
            </TableCell>
            <TableCell kind="mono" title={project.location.path}>
              {project.location.path}
            </TableCell>
            <TableCell kind="mono">{project.environmentId}</TableCell>
            <TableCell kind="numeric">{projectRuns.length}</TableCell>
            <TableCell kind="muted">{lastRun === undefined ? "Never" : <RelativeTime time={lastRun.createdAt} />}</TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
};

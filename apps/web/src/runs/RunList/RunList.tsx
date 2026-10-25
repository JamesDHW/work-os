import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, Runner, RunSummary } from "#web/api/apiTypes.ts";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { describeRun } from "../describeRun.ts";
import { describeTrigger } from "../describeTrigger.ts";
import { findOfflineMachine } from "../findOfflineMachine.ts";
import { RunStatusBadge } from "../RunStatusBadge/RunStatusBadge.tsx";
import { runList, runMeta, runRow, runText } from "./RunList.css.ts";

export type RunListProps = {
  readonly workspaceId: string;
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly emptyText: string;
  /** With the machines, an active run whose machine is offline says so (D79). */
  readonly runners?: readonly Runner[];
};

export const RunList: FC<RunListProps> = ({ runs, projects, emptyText, workspaceId, runners }) => {
  if (runs.length === 0) return <EmptyState>{emptyText}</EmptyState>;

  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  return (
    <ul className={runList}>
      {runs.map((run) => (
        <li key={run.id}>
          <Link className={runRow} to="/w/$workspaceId/runs/$runId" params={{ workspaceId: workspaceId, runId: run.id }}>
            <RunStatusBadge status={run.state.status} />
            <span className={runText}>{describeRun(run)}</span>
            {findOfflineMachine(run, projects, runners ?? []) === null ? null : <Chip tone="warning">Machine offline</Chip>}
            <span className={runMeta}>
              {projectNames.get(run.projectId) ?? "Unknown project"} · {run.standardId} · {describeTrigger(run.trigger)} · <RelativeTime time={run.updatedAt} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, RunSummary } from "../../api/apiTypes.ts";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { describeRun } from "../describeRun.ts";
import { describeTrigger } from "../describeTrigger.ts";
import { RunStatusBadge } from "../RunStatusBadge/RunStatusBadge.tsx";
import { runList, runMeta, runRow, runText } from "./RunList.css.ts";

export type RunListProps = {
  readonly workspaceId: string;
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly emptyText: string;
};

export const RunList: FC<RunListProps> = ({ runs, projects, emptyText, workspaceId }) => {
  if (runs.length === 0) return <EmptyState>{emptyText}</EmptyState>;

  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  return (
    <ul className={runList}>
      {runs.map((run) => (
        <li key={run.id}>
          <Link className={runRow} to="/w/$workspaceId/runs/$runId" params={{ workspaceId: workspaceId, runId: run.id }}>
            <RunStatusBadge status={run.state.status} />
            <span className={runText}>{describeRun(run)}</span>
            <span className={runMeta}>
              {projectNames.get(run.projectId) ?? "Unknown project"} · {run.standardId} · {describeTrigger(run.trigger)} · <RelativeTime time={run.updatedAt} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

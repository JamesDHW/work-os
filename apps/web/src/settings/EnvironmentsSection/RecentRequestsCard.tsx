import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { EnvironmentRequest } from "#web/api/apiTypes.ts";
import { useRunBoundary } from "#web/runs/RunBoundaryPanel/RunBoundaryPanel.hook.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { hostRow } from "./EnvironmentsSection.css.ts";
import { REQUEST_TABLE_COLUMNS } from "./environments.constants.ts";

export type RecentRequestsCardProps = {
  readonly workspaceId: string;
  readonly requests: readonly EnvironmentRequest[];
  readonly egress: readonly string[];
  readonly isBusy: boolean;
  readonly onAllowHere: (host: string) => () => void;
};

/** D77: what this environment's recent runs were refused or had masked, with a rule written from each in one click. */
export const RecentRequestsCard: FC<RecentRequestsCardProps> = ({ workspaceId, requests, egress, isBusy, onAllowHere }) => (
  <Card>
    <section aria-label="Recent requests">
      <SectionLabel count={requests.length}>Recent requests</SectionLabel>
      <MutedText>Blocked and masked requests of the runs in this environment. Allow a host in this environment for every run, or for the one standard that needs it.</MutedText>
      {requests.length === 0 ? (
        <EmptyState>No run in this environment has been refused anything yet.</EmptyState>
      ) : (
        <Table columns={REQUEST_TABLE_COLUMNS} label="Recent requests">
          {requests.map((request) => (
            <RequestRow key={`${request.host}:${request.outcome}`} workspaceId={workspaceId} request={request} isAllowed={egress.includes(request.host)} isBusy={isBusy} onAllowHere={onAllowHere} />
          ))}
        </Table>
      )}
    </section>
  </Card>
);

type RequestRowProps = Omit<RecentRequestsCardProps, "requests" | "egress"> & {
  readonly request: EnvironmentRequest;
  readonly isAllowed: boolean;
};

const RequestRow: FC<RequestRowProps> = ({ workspaceId, request, isAllowed, isBusy, onAllowHere }) => (
  <TableRow>
    <TableCell kind="mono">{request.host}</TableCell>
    <TableCell kind="shrink">
      <Chip tone={request.outcome === "blocked" ? "danger" : "neutral"}>{request.outcome === "blocked" ? "Blocked" : "Masked"}</Chip>
    </TableCell>
    <TableCell kind="numeric">{String(request.count)}</TableCell>
    <TableCell kind="muted">
      <Link to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: request.lastRunId }}>
        <RelativeTime time={request.lastAt} />
      </Link>
    </TableCell>
    <TableCell kind="shrink">{isAllowable(request, isAllowed) ? <AllowActions workspaceId={workspaceId} request={request} isBusy={isBusy} onAllowHere={onAllowHere} /> : null}</TableCell>
  </TableRow>
);

const isAllowable = (request: EnvironmentRequest, isAllowed: boolean): boolean => request.outcome === "blocked" && !isAllowed;

type AllowActionsProps = Omit<RequestRowProps, "isAllowed">;

const AllowActions: FC<AllowActionsProps> = ({ workspaceId, request, isBusy, onAllowHere }) => (
  <div className={hostRow}>
    <Button size="small" disabled={isBusy} onClick={onAllowHere(request.host)}>
      Allow in this environment
    </Button>
    {request.standardId === null ? null : <AllowForStandard workspaceId={workspaceId} standardId={request.standardId} host={request.host} />}
  </div>
);

type AllowForStandardProps = {
  readonly workspaceId: string;
  readonly standardId: string;
  readonly host: string;
};

const AllowForStandard: FC<AllowForStandardProps> = ({ workspaceId, standardId, host }) => {
  const boundary = useRunBoundary(workspaceId, standardId);

  return (
    <Button size="small" tone="ghost" isBusy={boundary.busyHost === host} onClick={boundary.handleAllow(host)}>
      {`Allow for ${standardId}`}
    </Button>
  );
};

import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { RunSummary } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { describeRun } from "../describeRun.ts";
import { describeTrigger } from "../describeTrigger.ts";
import { isActiveRun } from "../isActiveRun.ts";
import { runDuration } from "../runDuration.ts";
import { RunStateNote } from "../RunStateNote/RunStateNote.tsx";
import { RunStatusBadge } from "../RunStatusBadge/RunStatusBadge.tsx";
import { crumbLink, crumbs, metaRow, metaSeparator, runHeader, runTitle, titleRow } from "./RunHeader.css.ts";

export type RunHeaderProps = {
  readonly workspaceId: string;
  readonly run: RunSummary;
  readonly projectName: string;
  readonly isStopping: boolean;
  readonly onStop: () => void;
  /** The machine the run waits on, when it is offline (D79). */
  readonly offlineMachine: string | null;
};

export const RunHeader: FC<RunHeaderProps> = ({ workspaceId, run, projectName, isStopping, onStop, offlineMachine }) => (
  <header className={runHeader}>
    <nav className={crumbs} aria-label="Breadcrumb">
      <Link className={crumbLink} to="/w/$workspaceId/runs" params={{ workspaceId }}>
        Runs
      </Link>
      <Icon name="chevronRight" size="small" />
      <span>{run.id.slice(0, 8)}</span>
    </nav>
    <div className={titleRow}>
      <h1 className={runTitle}>{describeRun(run)}</h1>
      {isActiveRun(run) ? (
        <Button tone="danger" size="small" isBusy={isStopping} onClick={onStop}>
          <Icon name="stop" size="small" />
          Stop
        </Button>
      ) : null}
    </div>
    <div className={metaRow}>
      <RunStatusBadge status={run.state.status} isActive={isActiveRun(run)} />
      <span className={metaSeparator}>·</span>
      <Chip isMono icon="standard">
        {run.standardId}
      </Chip>
      <Chip icon="folder">{projectName}</Chip>
      {offlineMachine === null ? null : (
        <Chip tone="warning" icon="machine" title="The run continues when the machine reconnects.">
          {`Machine offline: ${offlineMachine}`}
        </Chip>
      )}
      <TriggerLabel workspaceId={workspaceId} trigger={run.trigger} />
      <span className={metaSeparator}>·</span>
      <span>
        Started <RelativeTime time={run.createdAt} />
      </span>
      <span className={metaSeparator}>·</span>
      <span>{runDuration(run, Date.now())}</span>
    </div>
    <RunStateNote state={run.state} />
  </header>
);

type TriggerLabelProps = {
  readonly workspaceId: string;
  readonly trigger: RunSummary["trigger"];
};

/** What started the run; a trigger links to the Triggers page, where its signal's payload is under Signals. */
const TriggerLabel: FC<TriggerLabelProps> = ({ workspaceId, trigger }) => {
  const label = describeTrigger(trigger);
  switch (trigger.kind) {
    case "manual":
    case "homeAgent":
      return <span>{label}</span>;
    case "schedule":
    case "event":
      return <TriggerLink workspaceId={workspaceId} label={label} name={trigger.name} />;
    default:
      return trigger satisfies never;
  }
};

type TriggerLinkProps = {
  readonly workspaceId: string;
  readonly label: string;
  readonly name: string;
};

const TriggerLink: FC<TriggerLinkProps> = ({ workspaceId, label, name }) => (
  <Link to="/w/$workspaceId/triggers" params={{ workspaceId }} title={`Trigger: ${name}`}>
    {label}: {name}
  </Link>
);

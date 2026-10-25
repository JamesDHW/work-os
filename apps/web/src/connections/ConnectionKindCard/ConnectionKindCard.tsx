import type { FC } from "react";

import type { Connection, ConnectionKind, SourceStatus } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Heading, MutedText } from "../../ui/Heading/Heading.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { AddConnectionDialog } from "../AddConnectionDialog/AddConnectionDialog.tsx";
import { useConnectionKindCard, type ConnectionKindCardModel, type TestOutcome } from "./ConnectionKindCard.hook.ts";
import { cardHeader, connectionActions, connectionList, connectionMeta, connectionRow, outcomeText, sourceRow } from "./ConnectionKindCard.css.ts";

export type ConnectionKindCardProps = {
  readonly workspaceId: string;
  readonly kind: ConnectionKind;
  readonly connections: readonly Connection[];
};

/** One kind of connection: its connections with Test and Remove, how its sources last polled with Poll now, and Add. */
export const ConnectionKindCard: FC<ConnectionKindCardProps> = ({ workspaceId, kind, connections }) => {
  const model = useConnectionKindCard(workspaceId);
  const hasConnection = connections.length > 0;

  return (
    <Card>
      <section aria-label={kind.label}>
        <div className={cardHeader}>
          <Heading level="section">{kind.label}</Heading>
          <Button size="small" onClick={model.handleAddClick}>
            <Icon name="plus" />
            Add
          </Button>
        </div>
        <MutedText>{kind.help}</MutedText>
        <ul className={connectionList}>
          {connections.map((connection) => (
            <ConnectionRow key={connection.id} connection={connection} model={model} outcome={model.outcomes[connection.id] ?? null} />
          ))}
        </ul>
        {hasConnection
          ? kind.sources.map((source) => <SourceRow key={source.sourceId} source={source} model={model} />)
          : null}
        <AddConnectionDialog workspaceId={workspaceId} kind={kind} isOpen={model.isAdding} onOpenChange={model.handleAddOpenChange} />
      </section>
    </Card>
  );
};

type ConnectionRowProps = {
  readonly connection: Connection;
  readonly model: ConnectionKindCardModel;
  readonly outcome: TestOutcome | null;
};

const ConnectionRow: FC<ConnectionRowProps> = ({ connection, model, outcome }) => (
  <li className={connectionRow} aria-label={connection.label}>
    <span>
      {connection.label} <span className={connectionMeta}>added <RelativeTime time={connection.createdAt} /></span>
      <TestOutcomeBadge outcome={outcome} />
    </span>
    <span className={connectionActions}>
      <Button size="small" isBusy={model.busyAction === `test:${connection.id}`} onClick={model.handleTest(connection.id)}>
        Test
      </Button>
      <Button size="small" tone="ghost" onClick={model.handleRemove(connection.id)}>
        Remove
      </Button>
    </span>
  </li>
);

const TestOutcomeBadge: FC<{ readonly outcome: TestOutcome | null }> = ({ outcome }) => {
  if (outcome === null) return null;

  return (
    <span className={outcomeText}>
      <StatusBadge tone={outcome.isWorking ? "success" : "danger"} label={outcome.message} />
    </span>
  );
};

const LastPoll: FC<{ readonly source: SourceStatus }> = ({ source }) => {
  if (source.lastPolledAt === null) return "Not polled yet";

  return (
    <>
      Last polled <RelativeTime time={source.lastPolledAt} /> · {source.lastSignalCount} new
    </>
  );
};

type SourceRowProps = {
  readonly source: SourceStatus;
  readonly model: ConnectionKindCardModel;
};

const SourceRow: FC<SourceRowProps> = ({ source, model }) => (
  <div className={sourceRow} aria-label={`${source.sourceId} polling`}>
    <span>
      <LastPoll source={source} />
      {source.lastError === null ? null : (
        <span className={outcomeText}>
          <StatusBadge tone="danger" label={source.lastError} />
        </span>
      )}
    </span>
    <Button size="small" isBusy={model.busyAction === `poll:${source.sourceId}`} onClick={model.handlePollNow(source.sourceId)}>
      Poll now
    </Button>
  </div>
);

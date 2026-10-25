import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "#web/ui/StatusBadge/StatusBadge.tsx";
import { CLOSED_REASON_LABELS, KIND_LABELS, KIND_TONES, PAYLOAD_LABELS } from "../inbox.constants.ts";
import { inboxList, rowMeta, rowRecipe, rowTitle, rowTop } from "./InboxList.css.ts";

export type InboxListProps = {
  readonly workspaceId: string;
  readonly inboxItems: readonly InboxItem[];
  readonly selectedId: string | null;
};

export const InboxList: FC<InboxListProps> = ({ workspaceId, inboxItems, selectedId }) => (
  <ul className={inboxList} aria-label="Inbox items">
    {inboxItems.map((inboxItem) => (
      <InboxRow key={inboxItem.id} workspaceId={workspaceId} inboxItem={inboxItem} isSelected={inboxItem.id === selectedId} />
    ))}
  </ul>
);

type InboxRowProps = {
  readonly workspaceId: string;
  readonly inboxItem: InboxItem;
  readonly isSelected: boolean;
};

const InboxRow: FC<InboxRowProps> = ({ workspaceId, inboxItem, isSelected }) => {
  const isOpen = inboxItem.status === "open";
  const isWaitingOnYou = inboxItem.isBlocking && isOpen;
  const detailLabel = PAYLOAD_LABELS[inboxItem.payload.kind];

  return (
    <li>
      <Link
        className={rowRecipe({ isSelected, isHandled: !isOpen })}
        to="/w/$workspaceId/inbox/$itemId"
        params={{ workspaceId, itemId: inboxItem.id }}
        aria-current={isSelected ? "true" : undefined}
      >
        <span className={rowTop}>
          <StatusBadge tone={KIND_TONES[inboxItem.kind]} label={detailLabel === null ? KIND_LABELS[inboxItem.kind] : `${KIND_LABELS[inboxItem.kind]} · ${detailLabel}`} />
          <RelativeTime time={inboxItem.closedAt ?? inboxItem.createdAt} />
        </span>
        <span className={rowTitle}>{inboxItem.title}</span>
        <span className={rowMeta}>
          {inboxItem.runId === null ? "From the Home agent" : `Run ${inboxItem.runId.slice(0, 8)}`}
          {isWaitingOnYou ? <Chip tone="warning">Blocking</Chip> : null}
          {inboxItem.closedReason === null ? null : <Chip>{CLOSED_REASON_LABELS[inboxItem.closedReason]}</Chip>}
        </span>
      </Link>
    </li>
  );
};

import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { InboxItem } from "../../api/apiTypes.ts";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { KIND_LABELS, KIND_TONES } from "../inbox.constants.ts";
import { handledLabel, inboxList, rowMeta, rowRecipe, rowTitle, rowTop } from "./InboxList.css.ts";

export type InboxListProps = {
  readonly workspaceId: string;
  readonly openItems: readonly InboxItem[];
  readonly handledItems: readonly InboxItem[];
  readonly selectedId: string | null;
};

export const InboxList: FC<InboxListProps> = ({ workspaceId, openItems, handledItems, selectedId }) => (
  <div>
    <ul className={inboxList} aria-label="Waiting">
      {openItems.map((inboxItem) => (
        <InboxRow key={inboxItem.id} workspaceId={workspaceId} inboxItem={inboxItem} isSelected={inboxItem.id === selectedId} />
      ))}
    </ul>
    {handledItems.length > 0 ? (
      <div className={handledLabel}>
        <SectionLabel count={handledItems.length}>Handled</SectionLabel>
      </div>
    ) : null}
    <ul className={inboxList} aria-label="Handled">
      {handledItems.map((inboxItem) => (
        <InboxRow key={inboxItem.id} workspaceId={workspaceId} inboxItem={inboxItem} isSelected={inboxItem.id === selectedId} />
      ))}
    </ul>
  </div>
);

type InboxRowProps = {
  readonly workspaceId: string;
  readonly inboxItem: InboxItem;
  readonly isSelected: boolean;
};

const InboxRow: FC<InboxRowProps> = ({ workspaceId, inboxItem, isSelected }) => {
  const isOpen = inboxItem.status === "open";
  const isWaitingOnYou = inboxItem.isBlocking && isOpen;

  return (
    <li>
      <Link
        className={rowRecipe({ isSelected, isHandled: !isOpen })}
        to="/w/$workspaceId/inbox/$itemId"
        params={{ workspaceId, itemId: inboxItem.id }}
        aria-current={isSelected ? "true" : undefined}
      >
        <span className={rowTop}>
          <StatusBadge tone={KIND_TONES[inboxItem.payload.kind]} label={KIND_LABELS[inboxItem.payload.kind]} />
          <RelativeTime time={inboxItem.createdAt} />
        </span>
        <span className={rowTitle}>{inboxItem.title}</span>
        <span className={rowMeta}>
          {inboxItem.runId === null ? "From outside work-os" : `Run ${inboxItem.runId.slice(0, 8)}`}
          {isWaitingOnYou ? <Chip tone="warning">Blocking</Chip> : null}
        </span>
      </Link>
    </li>
  );
};

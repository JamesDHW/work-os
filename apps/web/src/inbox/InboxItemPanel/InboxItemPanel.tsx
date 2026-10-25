import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { InboxItem, RunDetail } from "#web/api/apiTypes.ts";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "#web/ui/StatusBadge/StatusBadge.tsx";
import { CLOSED_REASON_LABELS, KIND_LABELS, KIND_TONES, PAYLOAD_LABELS } from "../inbox.constants.ts";
import { HandledSummary } from "./HandledSummary.tsx";
import { InboxItemActions } from "./InboxItemActions.tsx";
import { panelHeader, panelMeta, panelRecipe, panelTitle, panelTitles } from "./InboxItemPanel.css.ts";
import { useInboxItemPanel } from "./InboxItemPanel.hook.ts";
import { InboxPayload } from "./InboxPayload.tsx";

export type InboxItemPanelProps = {
  readonly workspaceId: string;
  readonly inboxItem: InboxItem;
  readonly reviewedRun: RunDetail | null;
  /** "detail" in the Inbox (with keyboard shortcuts); "card" where items are answered inline, such as Home. */
  readonly variant: "detail" | "card";
};

export const InboxItemPanel: FC<InboxItemPanelProps> = ({ workspaceId, inboxItem, reviewedRun, variant }) => {
  const model = useInboxItemPanel(workspaceId, inboxItem, variant === "detail");
  const isOpen = inboxItem.status === "open";
  const runForReview = variant === "detail" ? reviewedRun : null;
  const detailLabel = PAYLOAD_LABELS[inboxItem.payload.kind];
  const isWaitingOnYou = inboxItem.isBlocking && isOpen;

  return (
    <section className={panelRecipe({ variant })} aria-label={inboxItem.title}>
      <header className={panelHeader}>
        <div className={panelTitles}>
          <div className={panelMeta}>
            <StatusBadge tone={KIND_TONES[inboxItem.kind]} label={KIND_LABELS[inboxItem.kind]} />
            {detailLabel === null ? null : <Chip>{detailLabel}</Chip>}
            {isWaitingOnYou ? <Chip tone="warning">Blocking</Chip> : null}
            <RelativeTime time={inboxItem.createdAt} />
            {inboxItem.runId === null ? null : (
              <Link to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: inboxItem.runId }}>
                Open the run
              </Link>
            )}
          </div>
          <h2 className={panelTitle}>{inboxItem.title}</h2>
        </div>
        {isOpen ? <InboxItemActions model={model} payload={inboxItem.payload} canDismiss={inboxItem.canDismiss} /> : <Chip>{describeHandled(inboxItem)}</Chip>}
      </header>
      {isOpen ? <InboxPayload workspaceId={workspaceId} model={model} payload={inboxItem.payload} reviewedRun={runForReview} /> : <HandledSummary inboxItem={inboxItem} />}
    </section>
  );
};

const describeHandled = (inboxItem: InboxItem): string => (inboxItem.closedReason === null ? inboxItem.status : CLOSED_REASON_LABELS[inboxItem.closedReason]);

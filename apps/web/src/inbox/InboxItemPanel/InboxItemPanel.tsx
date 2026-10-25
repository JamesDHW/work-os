import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { InboxItem, RunDetail } from "../../api/apiTypes.ts";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { KIND_LABELS, KIND_TONES } from "../inbox.constants.ts";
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

  return (
    <section className={panelRecipe({ variant })} aria-label={inboxItem.title}>
      <header className={panelHeader}>
        <div className={panelTitles}>
          <div className={panelMeta}>
            <StatusBadge tone={KIND_TONES[inboxItem.payload.kind]} label={KIND_LABELS[inboxItem.payload.kind]} />
            {inboxItem.isBlocking ? <Chip tone="warning">Blocking</Chip> : null}
            <RelativeTime time={inboxItem.createdAt} />
            {inboxItem.runId === null ? null : (
              <Link to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: inboxItem.runId }}>
                Open the run
              </Link>
            )}
          </div>
          <h2 className={panelTitle}>{inboxItem.title}</h2>
        </div>
        {isOpen ? <InboxItemActions model={model} payload={inboxItem.payload} /> : <Chip>{inboxItem.status}</Chip>}
      </header>
      {isOpen ? <InboxPayload workspaceId={workspaceId} model={model} payload={inboxItem.payload} reviewedRun={runForReview} /> : null}
    </section>
  );
};

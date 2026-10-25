import type { FC } from "react";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Menu } from "#web/ui/Menu/Menu.tsx";
import { DURATION_LABELS } from "../inbox.constants.ts";
import { panelActions } from "./InboxItemPanel.css.ts";
import type { InboxItemPanelModel } from "./InboxItemPanel.hook.ts";

export type InboxItemActionsProps = {
  readonly model: InboxItemPanelModel;
  readonly payload: InboxItem["payload"];
  readonly canDismiss: boolean;
};

/** The item's actions, top right; Dismiss only once its run has finished (D72). */
export const InboxItemActions: FC<InboxItemActionsProps> = ({ model, payload, canDismiss }) => (
  <div className={panelActions}>
    {canDismiss ? (
      <Button disabled={model.isBusy} onClick={model.handleDismissClick} title="Nothing waits on this any more">
        Dismiss
      </Button>
    ) : null}
    <AnswerActions model={model} payload={payload} />
  </div>
);

type AnswerActionsProps = {
  readonly model: InboxItemPanelModel;
  readonly payload: InboxItem["payload"];
};

/** Reject, Request revision and Approve. Questions answer from the reply box instead. */
const AnswerActions: FC<AnswerActionsProps> = ({ model, payload }) => {
  switch (payload.kind) {
    case "approval": {
      const longerDurations = payload.durations.filter((duration) => duration !== "once");
      const moreEntries = longerDurations.map((duration) => ({ id: duration, label: DURATION_LABELS[duration], onSelect: model.handleApproveClick(duration) }));
      return (
        <>
          <Button tone="danger" disabled={model.isBusy} onClick={model.handleRejectClick}>
            Reject
          </Button>
          {moreEntries.length > 0 ? <Menu heading="Approve for longer" items={moreEntries} trigger={<Button disabled={model.isBusy}>More…</Button>} /> : null}
          <Button tone="primary" isBusy={model.isBusy} onClick={model.handleApproveClick("once")}>
            {DURATION_LABELS.once}
          </Button>
        </>
      );
    }
    case "review":
      return (
        <>
          <Button tone="danger" disabled={model.isBusy} onClick={model.handleRejectClick}>
            Reject
          </Button>
          <Button disabled={model.isBusy || model.replyText.trim().length === 0} onClick={model.handleRequestRevisionClick} title="Write what should change below first">
            Request revision
          </Button>
          <Button tone="primary" isBusy={model.isBusy} onClick={model.handleAcceptClick}>
            Accept
          </Button>
        </>
      );
    case "escalation":
      return (
        <Button tone="primary" isBusy={model.isBusy} onClick={model.handleAcknowledgeClick}>
          Acknowledge
        </Button>
      );
    case "question":
      return null;
    default:
      return payload satisfies never;
  }
};

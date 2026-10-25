import type { FC } from "react";

import type { InboxItem } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Menu } from "../../ui/Menu/Menu.tsx";
import { DURATION_LABELS } from "../inbox.constants.ts";
import { panelActions } from "./InboxItemPanel.css.ts";
import type { InboxItemPanelModel } from "./InboxItemPanel.hook.ts";

export type InboxItemActionsProps = {
  readonly model: InboxItemPanelModel;
  readonly payload: InboxItem["payload"];
};

/** Reject, Request revision and Approve, top right of the item. Questions answer from the reply box instead. */
export const InboxItemActions: FC<InboxItemActionsProps> = ({ model, payload }) => {
  switch (payload.kind) {
    case "approval": {
      const longerDurations = payload.durations.filter((duration) => duration !== "once");
      const moreEntries = longerDurations.map((duration) => ({ id: duration, label: DURATION_LABELS[duration], onSelect: model.handleApproveClick(duration) }));
      return (
        <div className={panelActions}>
          <Button tone="danger" disabled={model.isBusy} onClick={model.handleRejectClick}>
            Reject
          </Button>
          {moreEntries.length > 0 ? <Menu heading="Approve for longer" items={moreEntries} trigger={<Button disabled={model.isBusy}>More…</Button>} /> : null}
          <Button tone="primary" isBusy={model.isBusy} onClick={model.handleApproveClick("once")}>
            {DURATION_LABELS.once}
          </Button>
        </div>
      );
    }
    case "review":
      return (
        <div className={panelActions}>
          <Button tone="danger" disabled={model.isBusy} onClick={model.handleRejectClick}>
            Reject
          </Button>
          <Button disabled={model.isBusy || model.replyText.trim().length === 0} onClick={model.handleRequestRevisionClick} title="Write what should change below first">
            Request revision
          </Button>
          <Button tone="primary" isBusy={model.isBusy} onClick={model.handleAcceptClick}>
            Accept
          </Button>
        </div>
      );
    case "escalation":
    case "fyi":
      return (
        <div className={panelActions}>
          <Button tone="primary" isBusy={model.isBusy} onClick={model.handleAcknowledgeClick}>
            Acknowledge
          </Button>
        </div>
      );
    case "question":
      return null;
    default:
      return payload satisfies never;
  }
};

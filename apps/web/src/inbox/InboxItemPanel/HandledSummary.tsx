import type { FC } from "react";

import type { InboxItem } from "#web/api/apiTypes.ts";
import { KeyValue } from "#web/ui/KeyValue/KeyValue.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { CLOSED_REASON_LABELS } from "../inbox.constants.ts";
import { describeAnswer } from "./describeAnswer.ts";

export type HandledSummaryProps = {
  readonly inboxItem: InboxItem;
};

/** Why a handled item stopped waiting and, when a person answered it, the answer. */
export const HandledSummary: FC<HandledSummaryProps> = ({ inboxItem }) => {
  const reason = inboxItem.closedReason === null ? "Open" : CLOSED_REASON_LABELS[inboxItem.closedReason];
  const entries = [
    { label: "Handled", value: reason },
    { label: "When", value: inboxItem.closedAt === null ? "—" : <RelativeTime time={inboxItem.closedAt} /> },
    ...(inboxItem.answer === null ? [] : [{ label: "Answer", value: describeAnswer(inboxItem.answer) }]),
  ];
  return <KeyValue entries={entries} />;
};

import type { InboxAnswer } from "#web/api/apiTypes.ts";
import { DURATION_LABELS } from "../inbox.constants.ts";

export const describeAnswer = (answer: InboxAnswer): string => {
  switch (answer.kind) {
    case "reply":
      return answer.text;
    case "approve":
      return DURATION_LABELS[answer.duration];
    case "reject":
      return describeRejection(answer.reason);
    case "accept":
      return "Accepted";
    case "requestRevision":
      return `Revision requested: ${answer.comment}`;
    case "acknowledge":
      return "Acknowledged";
    default:
      return answer satisfies never;
  }
};

const describeRejection = (reason: string | undefined): string => {
  const hasReason = reason !== undefined && reason.length > 0;
  return hasReason ? `Rejected: ${reason}` : "Rejected";
};

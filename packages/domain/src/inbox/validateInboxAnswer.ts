import { ConflictError } from "@work-os/shared/ConflictError";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import type { InboxAnswer, InboxAnswerKind } from "./InboxAnswer.ts";
import type { InboxItem, InboxPayload } from "./InboxItem.ts";
import { ANSWERS_BY_ITEM_KIND } from "./validateInboxAnswer.constants.ts";

export class InboxAnswerMismatchError extends InvalidRequestError {}
export class InboxItemClosedError extends ConflictError {}

export const validateInboxAnswer = (
  inboxItem: InboxItem,
  answer: InboxAnswer,
): InboxAnswer | InboxAnswerMismatchError | InboxItemClosedError => {
  if (inboxItem.state.status !== "open") return new InboxItemClosedError(`Inbox inboxItem ${inboxItem.id} is ${inboxItem.state.status}.`);

  const allowedAnswers: readonly InboxAnswerKind[] = ANSWERS_BY_ITEM_KIND[inboxItem.payload.kind];
  if (!allowedAnswers.includes(answer.kind)) {
    return new InboxAnswerMismatchError(`A ${inboxItem.payload.kind} inboxItem cannot be answered with "${answer.kind}".`);
  }
  switch (answer.kind) {
    case "approve":
      return validateApproval(inboxItem.payload, answer);
    case "reply":
      return validateReply(inboxItem.payload, answer);
    case "reject":
    case "accept":
    case "requestRevision":
    case "acknowledge":
      return answer;
    default:
      return answer satisfies never;
  }
};

const validateReply = (payload: InboxPayload, answer: Extract<InboxAnswer, { readonly kind: "reply" }>): InboxAnswer | InboxAnswerMismatchError => {
  const isAccepted = payload.kind !== "question" || payload.allowFreeText !== false || payload.options.includes(answer.text.trim());
  if (isAccepted) return answer;

  return new InboxAnswerMismatchError(`This question only accepts one of: ${payload.options.join(", ")}.`);
};

const validateApproval = (
  payload: InboxPayload,
  answer: Extract<InboxAnswer, { readonly kind: "approve" }>,
): InboxAnswer | InboxAnswerMismatchError => {
  if (payload.kind !== "approval") return new InboxAnswerMismatchError("Only approval items accept an approval.");
  if (!payload.durations.includes(answer.duration)) {
    return new InboxAnswerMismatchError(`Duration "${answer.duration}" is not offered for this action.`);
  }

  const editedFields = Object.keys(answer.editedArguments ?? {});
  const hasForbiddenEdit = editedFields.some((field) => !payload.editableFields.includes(field));
  if (hasForbiddenEdit) return new InboxAnswerMismatchError("Only the action's editable text fields can be changed.");

  return answer;
};

import type { components } from "@work-os/api-types/apiSchema";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import { APPROVAL_DURATIONS, INBOX_ANSWER_HELP } from "../cli.constants.ts";

export type InboxAnswer = components["schemas"]["InboxAnswer"];

const textOf = (words: readonly string[]): string => words.join(" ").trim();

const parseApproval = (words: readonly string[]): InboxAnswer | InvalidRequestError => {
  const duration = APPROVAL_DURATIONS.find((candidate) => candidate === (words[0] ?? "once"));
  if (duration === undefined) return new InvalidRequestError(`Approve for once, run or standard, not "${textOf(words)}".`);
  return { kind: "approve", duration };
};

const parseWithText = (kind: "reply" | "revise", words: readonly string[]): InboxAnswer | InvalidRequestError => {
  const text = textOf(words);
  if (text.length === 0) return new InvalidRequestError(`${kind} needs some text. ${INBOX_ANSWER_HELP}`);
  if (kind === "reply") return { kind: "reply", text };
  return { kind: "requestRevision", comment: text };
};

const parseRejection = (words: readonly string[]): InboxAnswer => {
  const reason = textOf(words);
  if (reason.length === 0) return { kind: "reject" };
  return { kind: "reject", reason };
};

/** `work-os inbox answer <id> <verb> …`: the words after the item id as an inbox answer. */
export const parseInboxAnswer = (words: readonly string[]): InboxAnswer | InvalidRequestError => {
  const [verb, ...rest] = words;
  switch (verb) {
    case "reply":
    case "revise":
      return parseWithText(verb, rest);
    case "approve":
      return parseApproval(rest);
    case "reject":
      return parseRejection(rest);
    case "accept":
      return { kind: "accept" };
    case "acknowledge":
      return { kind: "acknowledge" };
    case undefined:
    default:
      return new InvalidRequestError(INBOX_ANSWER_HELP);
  }
};

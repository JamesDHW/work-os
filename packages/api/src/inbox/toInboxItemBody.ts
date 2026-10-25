import type { z } from "@hono/zod-openapi";
import { closedAtOf } from "@work-os/domain/inbox/closedAtOf";
import { closedReasonOf } from "@work-os/domain/inbox/closedReasonOf";
import { inboxItemKind } from "@work-os/domain/inbox/inboxItemKind";
import type { InboxItem, InboxPayload } from "@work-os/domain/inbox/InboxItem";
import type { InboxAnswer } from "@work-os/domain/inbox/InboxAnswer";
import type { JsonObject } from "@work-os/domain/json/Json";
import type { InboxItemSchema } from "@work-os/protocol/api/inbox.schema";

import { toOpaqueJson } from "../http/toOpaqueJson.ts";

export type InboxItemBody = z.output<typeof InboxItemSchema>;

export type InboxItemExtras = {
  readonly canDismiss: boolean;
  readonly projectId: string | null;
};

export const toInboxItemBody = (inboxItem: InboxItem, extras: InboxItemExtras = { canDismiss: false, projectId: null }): InboxItemBody => ({
  id: inboxItem.id,
  runId: inboxItem.runId,
  projectId: extras.projectId,
  kind: inboxItemKind(inboxItem.payload),
  title: inboxItem.title,
  isBlocking: inboxItem.isBlocking,
  payload: toPayloadBody(inboxItem.payload),
  status: inboxItem.state.status,
  closedReason: closedReasonOf(inboxItem.state),
  closedAt: closedAtOf(inboxItem.state),
  answer: inboxItem.state.status === "answered" ? toAnswerBody(inboxItem.state.answer) : null,
  answeredBy: inboxItem.state.status === "answered" ? inboxItem.state.answeredBy : null,
  canDismiss: extras.canDismiss,
  createdAt: inboxItem.createdAt,
});

const toAnswerBody = (answer: InboxAnswer): InboxItemBody["answer"] => {
  if (answer.kind !== "approve") return answer;

  return { kind: "approve", duration: answer.duration, editedArguments: toTextFields(answer.editedArguments) };
};

const toTextFields = (fields: JsonObject | undefined): Readonly<Record<string, string>> | undefined => {
  if (fields === undefined) return undefined;

  return Object.fromEntries(Object.entries(fields).map(([field, value]) => [field, typeof value === "string" ? value : JSON.stringify(value)]));
};

const toPayloadBody = (payload: InboxPayload): InboxItemBody["payload"] => {
  switch (payload.kind) {
    case "question":
      return { ...payload, options: [...payload.options], allowFreeText: payload.allowFreeText ?? true };
    case "approval":
      return {
        ...payload,
        arguments: toOpaqueJson(payload.arguments),
        editableFields: [...payload.editableFields],
        durations: [...payload.durations],
      };
    case "review":
    case "escalation":
      return payload;
    default:
      return payload satisfies never;
  }
};

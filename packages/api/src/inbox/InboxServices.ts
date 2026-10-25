import type { AnswerInboxItem } from "@work-os/core/inbox/answerInboxItem";
import type { DismissInboxItem } from "@work-os/core/inbox/dismissInboxItem";
import type { ListInbox } from "@work-os/core/inbox/listInbox";

export type InboxServices = {
  readonly listInbox: ListInbox;
  readonly answerInboxItem: AnswerInboxItem;
  readonly dismissInboxItem: DismissInboxItem;
};

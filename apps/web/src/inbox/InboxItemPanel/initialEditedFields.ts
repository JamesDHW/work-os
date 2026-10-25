import type { InboxItem } from "../../api/apiTypes.ts";

/** The text an approver may edit, starting from what the agent proposed. */
export const initialEditedFields = (inboxItem: InboxItem): Readonly<Record<string, string>> => {
  if (inboxItem.payload.kind !== "approval") return {};

  const { arguments: callArguments, editableFields } = inboxItem.payload;
  return Object.fromEntries(editableFields.map((field) => [field, String(callArguments[field] ?? "")]));
};

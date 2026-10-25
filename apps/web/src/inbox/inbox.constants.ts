import type { Tone } from "#web/ui/Dot/Dot.tsx";

export const DURATION_LABELS = {
  once: "Approve once",
  run: "Approve for this run",
  standard: "Always for this standard",
} as const;

/** D72: an item needs information or permission. */
export const KIND_LABELS = {
  question: "Question",
  approval: "Approval",
} as const;

export const KIND_TONES = {
  question: "info",
  approval: "warning",
} as const satisfies Readonly<Record<keyof typeof KIND_LABELS, Tone>>;

/** What exactly the item asks, shown beside its kind when it differs. */
export const PAYLOAD_LABELS = {
  question: null,
  escalation: "Escalation",
  approval: null,
  review: "Review",
} as const;

export const CLOSED_REASON_LABELS = {
  answered: "Answered",
  repliedInRun: "Answered in the run",
  runStopped: "Run stopped",
  runFailed: "Run failed",
  runDeleted: "Run deleted",
  dismissed: "Dismissed",
} as const;

export const INBOX_FILTERS = [
  { id: "all", label: "All" },
  { id: "questions", label: "Questions" },
  { id: "approvals", label: "Approvals" },
  { id: "handled", label: "Handled" },
] as const;

export type InboxFilter = (typeof INBOX_FILTERS)[number]["id"];

export const INBOX_EMPTY_TEXT = {
  all: "Nothing needs you.",
  questions: "No run is waiting for an answer.",
  approvals: "Nothing waits for your permission.",
  handled: "Nothing handled yet.",
} as const satisfies Readonly<Record<InboxFilter, string>>;

export const HANDLED_ITEMS_SHOWN = 50;

export const REPLY_FIELD_ID = "inbox-reply";
export const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/u;
export const STANDARD_SAVE_CAPABILITY = "workos.standard.save";

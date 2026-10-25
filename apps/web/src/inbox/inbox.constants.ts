import type { Tone } from "#web/ui/Dot/Dot.tsx";

export const DURATION_LABELS = {
  once: "Approve once",
  run: "Approve for this run",
  standard: "Always for this standard",
} as const;

export const KIND_LABELS = {
  question: "Question",
  approval: "Approval",
  review: "Review",
  escalation: "Escalation",
  fyi: "FYI",
} as const;

export const KIND_TONES = {
  question: "info",
  approval: "warning",
  review: "success",
  escalation: "danger",
  fyi: "neutral",
} as const satisfies Readonly<Record<keyof typeof KIND_LABELS, Tone>>;

export const INBOX_FILTERS = [
  { id: "all", label: "All" },
  { id: "blocking", label: "Blocking" },
  { id: "approvals", label: "Approvals" },
  { id: "reviews", label: "Reviews" },
  { id: "fyi", label: "FYI" },
] as const;

export type InboxFilter = (typeof INBOX_FILTERS)[number]["id"];

export const HANDLED_ITEMS_SHOWN = 20;

export const REPLY_FIELD_ID = "inbox-reply";
export const FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/u;
export const STANDARD_SAVE_CAPABILITY = "workos.standard.save";

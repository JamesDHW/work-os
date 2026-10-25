import type { StatusTone } from "#web/ui/StatusBadge/StatusBadge.tsx";

export type RunStatus = "preparing" | "running" | "waiting" | "checking" | "reviewing" | "completed" | "failed" | "stopped";

export const RUN_STATUS_TONES = {
  preparing: "neutral",
  running: "info",
  waiting: "warning",
  checking: "info",
  reviewing: "warning",
  completed: "success",
  failed: "danger",
  stopped: "neutral",
} as const satisfies Readonly<Record<RunStatus, StatusTone>>;

export const RUN_STATUS_LABELS = {
  preparing: "Preparing",
  running: "Working",
  waiting: "Waiting for you",
  checking: "Checking",
  reviewing: "In review",
  completed: "Done",
  failed: "Failed",
  stopped: "Stopped",
} as const satisfies Readonly<Record<RunStatus, string>>;

export const ACTIVE_RUN_STATUSES: ReadonlySet<RunStatus> = new Set(["preparing", "running", "waiting", "checking", "reviewing"]);

export const WAITING_REASON_LABELS = {
  approval: "Waiting for an approval in the inbox.",
  question: "Waiting for your answer in the inbox.",
  input: "Waiting for your next message.",
  runnerOffline: "Waiting for the machine to come back online.",
} as const;

export const OUTCOME_LABELS = {
  accepted: "Accepted",
  rejected: "Rejected",
  unreviewed: "Finished without review",
} as const;

export const CHANGE_LABELS = {
  added: "A",
  modified: "M",
  deleted: "D",
} as const;

export const CALL_STATUS_TONES = {
  pending: "warning",
  succeeded: "success",
  failed: "danger",
  refused: "neutral",
} as const satisfies Readonly<Record<"pending" | "succeeded" | "failed" | "refused", StatusTone>>;

export const MESSAGE_MODE_SEGMENTS = [
  { value: "followUp", label: "After this turn" },
  { value: "steer", label: "Interrupt now" },
] as const;

export const RUN_PANEL_TABS = [
  { id: "changes", label: "Changes" },
  { id: "capabilities", label: "Capabilities" },
  { id: "spec", label: "Spec" },
  { id: "usage", label: "Usage" },
  { id: "boundary", label: "Boundary" },
] as const;

export const USAGE_TABLE_COLUMNS = [
  { id: "model", label: "Model" },
  { id: "effort", label: "Effort" },
  { id: "input", label: "In" },
  { id: "output", label: "Out" },
  { id: "cache", label: "Cache read" },
  { id: "cost", label: "Cost" },
] as const;

export type RunPanelTab = (typeof RUN_PANEL_TABS)[number]["id"];

export const TOOL_PREVIEW_LENGTH = 120;
export const FOLLOW_BOTTOM_THRESHOLD_PIXELS = 24;

export const TRIGGER_SOURCE_LABELS: Readonly<Record<string, string>> = { github: "GitHub PR" };

export const RUN_TABLE_COLUMNS = [
  { id: "status", label: "Status" },
  { id: "name", label: "Run" },
  { id: "project", label: "Project" },
  { id: "standard", label: "Standard" },
  { id: "trigger", label: "Trigger" },
  { id: "started", label: "Started" },
  { id: "duration", label: "Duration" },
  { id: "tokens", label: "Tokens" },
] as const;

export const RUN_STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "waiting", label: "Waiting for you" },
  { value: "finished", label: "Finished" },
  { value: "failed", label: "Failed" },
] as const;

export type RunStatusFilter = (typeof RUN_STATUS_FILTERS)[number]["value"];

export const TRIGGER_FILTERS = [
  { value: "all", label: "Any trigger" },
  { value: "manual", label: "Manual" },
  { value: "schedule", label: "Schedule" },
  { value: "event", label: "Event" },
  { value: "homeAgent", label: "Home agent" },
] as const;

export type TriggerFilter = (typeof TRIGGER_FILTERS)[number]["value"];

export const NO_RUN_FILTERS = { query: "", status: "all", standardId: "", projectId: "", trigger: "all" } as const;

/** Observations the Boundary tab shows: what the egress gateway did (D67). */
export const BOUNDARY_KINDS: readonly string[] = ["egressBlocked", "egressMasked"];

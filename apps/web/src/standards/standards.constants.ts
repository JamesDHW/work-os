export const REVIEW_MODES = ["required", "optional", "none"] as const;

export const REVIEW_MODE_LABELS = {
  required: "Required: a person accepts every run",
  optional: "Optional: finished runs can be reviewed later",
  none: "None: runs finish on their own",
} as const;

/** D55, lowest rung first. Raising a rung is a person's decision, made here. */
export const AUTONOMY_SEGMENTS = [
  { value: "observe", label: "Observe", explanation: "Triggers only raise an FYI in the inbox; nothing runs on its own." },
  { value: "draft", label: "Draft", explanation: "Runs happen, and every action outside the folder asks, once at a time." },
  { value: "supervised", label: "Supervised", explanation: "Actions ask; you can approve them for the run or always for this standard." },
  { value: "trusted", label: "Trusted", explanation: "Reversible actions go ahead on their own; irreversible ones still ask." },
] as const;

export const MODEL_TIERS = ["fast", "default", "capable"] as const;

export const STANDARD_TABLE_COLUMNS = [
  { id: "standard", label: "Standard" },
  { id: "agent", label: "Agent" },
  { id: "autonomy", label: "Autonomy" },
  { id: "review", label: "Review" },
  { id: "checks", label: "Checks" },
  { id: "capabilities", label: "Capabilities" },
  { id: "lastRun", label: "Last run" },
  { id: "runs", label: "Runs (accepted)" },
  { id: "tokens", label: "Avg tokens / run" },
  { id: "signals", label: "Signals (30 d)" },
] as const;

export const EDITOR_TABS = [
  { id: "criteria", label: "STANDARD.md" },
  { id: "method", label: "METHOD.md" },
  { id: "wrong", label: "What went wrong" },
] as const;

/** Plain names for observation kinds in the "What went wrong" tab. */
export const OBSERVATION_KIND_LABELS: Readonly<Record<string, string>> = {
  humanCorrection: "Corrected before approving",
  capabilityRefused: "Refused actions",
  checkFailed: "Failed checks",
  reviewRejected: "Rejected reviews",
  revisionRequested: "Revisions asked for",
  questionAsked: "Questions it had to ask",
  methodDeviation: "Departed from the method",
  egressBlocked: "Blocked network hosts",
  egressMasked: "Masked secrets",
  capabilityAddedDuringRun: "Capabilities added mid-run",
  autonomyChanged: "Autonomy changes",
};

export type EditorTab = (typeof EDITOR_TABS)[number]["id"];

export const REVIEW_MODES = ["required", "optional", "none"] as const;

export const REVIEW_MODE_LABELS = {
  required: "Required: a person accepts every run",
  optional: "Optional: finished runs can be reviewed later",
  none: "None: runs finish on their own",
} as const;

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

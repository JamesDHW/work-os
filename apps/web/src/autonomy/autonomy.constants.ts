/** D55, lowest rung first. Raising a rung is a person's decision, made here. */
export const AUTONOMY_SEGMENTS = [
  { value: "observe", label: "Observe", explanation: "Triggers only raise an FYI in the inbox; nothing runs on its own." },
  { value: "draft", label: "Draft", explanation: "Runs happen, and every action outside the folder asks, once at a time." },
  { value: "supervised", label: "Supervised", explanation: "Actions ask; you can approve them for the run or always for this standard." },
  { value: "trusted", label: "Trusted", explanation: "Reversible actions go ahead on their own; irreversible ones still ask." },
] as const;

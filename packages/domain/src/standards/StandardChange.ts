/** One saved version of a standard: its revision, and what the change was for (D57, phase 2 §6). */
export type StandardChange = {
  readonly revision: string;
  readonly savedAt: string;
  readonly summary: string;
  /** What should go better, and why this change would do it; empty for changes made without one. */
  readonly hypothesis: string;
  readonly citedObservationIds: readonly string[];
};

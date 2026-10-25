/** An observation's quote is the line it rests on, not a transcript. */
export const QUOTE_LIMIT = 500;

/** Observations that mean the person had to step in, for "corrections before and after" a change (phase 2 §6). */
export const CORRECTION_KINDS: readonly string[] = ["humanCorrection", "capabilityRefused", "checkFailed", "reviewRejected", "revisionRequested", "questionAsked", "methodDeviation"];

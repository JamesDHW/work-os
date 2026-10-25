/** Signals work-os writes itself (D72): notes from runs and the Home agent, and what an `observe` trigger saw. */
export const WORKOS_SIGNAL_SOURCE = "workos";

export const WORKOS_SIGNAL_KINDS = {
  note: "workos.note",
  triggerObserved: "workos.triggerObserved",
} as const;

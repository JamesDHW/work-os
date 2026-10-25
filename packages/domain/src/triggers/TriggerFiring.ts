import type { InboxItemId, RunId, SignalId, TriggerId } from "../identifiers/Identifiers.ts";

/** `started`: a run began. `observed`: an FYI item instead, under `observe` autonomy. `failed`: neither happened. */
export type TriggerFiringOutcome = "started" | "observed" | "failed";

export type TriggerFiring = {
  readonly id: string;
  readonly triggerId: TriggerId;
  readonly signalId: SignalId | null;
  readonly runId: RunId | null;
  readonly inboxItemId: InboxItemId | null;
  readonly outcome: TriggerFiringOutcome;
  readonly message: string | null;
  readonly firedAt: string;
};

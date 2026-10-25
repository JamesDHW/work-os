import type { InboxItemId, RunId, SignalId, TriggerId } from "../identifiers/Identifiers.ts";

/** `started`: a run began. `observed`: a signal on Home instead, under `observe` autonomy (D72); `inboxItemId` is set only on firings from before phase 3. `failed`: neither happened. */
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

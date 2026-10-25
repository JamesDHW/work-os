import type { ProjectId, StandardId, TriggerId, UserId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { Autonomy } from "../standards/Autonomy.ts";
import type { SignalFilter } from "./SignalFilter.ts";

/** When a trigger fires: on a cron schedule, or when a source emits a matching signal (D61). */
export type TriggerWhen =
  | { readonly kind: "schedule"; readonly cron: string }
  | {
      readonly kind: "event";
      readonly source: string;
      /** Empty matches every signal of the source. */
      readonly signalKinds: readonly string[];
      /** Every filter must hold; empty matches every signal of those kinds. */
      readonly filters: readonly SignalFilter[];
    };

export type EventTriggerWhen = Extract<TriggerWhen, { readonly kind: "event" }>;

export type TriggerKind = TriggerWhen["kind"];

export type Trigger = {
  readonly id: TriggerId;
  readonly workspaceId: WorkspaceId;
  readonly name: string;
  readonly standardId: StandardId;
  readonly projectId: ProjectId;
  /** Replaces the standard's autonomy for the runs this trigger starts (D55). */
  readonly autonomy: Autonomy;
  /** The run's prompt; `{{signal.title}}`-style placeholders are filled from the signal. */
  readonly promptTemplate: string;
  readonly when: TriggerWhen;
  readonly isEnabled: boolean;
  /** Runs this trigger starts act for this person (D23). */
  readonly createdBy: UserId;
  readonly createdAt: string;
  readonly lastFiredAt: string | null;
};

import type { SignalId, TriggerId } from "../identifiers/Identifiers.ts";

/** What started a run. Every kind still acts for a person (D23): the one who pressed Play, created the trigger, or talked to the Home agent. */
export type RunTrigger =
  | { readonly kind: "manual" }
  | { readonly kind: "schedule"; readonly triggerId: TriggerId; readonly name: string }
  | { readonly kind: "event"; readonly triggerId: TriggerId; readonly name: string; readonly source: string; readonly signalId: SignalId | null }
  | { readonly kind: "homeAgent"; readonly conversationId: string };

export type RunTriggerKind = RunTrigger["kind"];

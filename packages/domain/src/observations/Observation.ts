import type { ObservationId, RunId, StandardId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";

export type ObservationKind =
  | "questionAsked"
  | "capabilityRefused"
  | "capabilityAddedDuringRun"
  | "humanCorrection"
  | "checkFailed"
  | "reviewRejected"
  | "revisionRequested"
  | "egressBlocked"
  | "egressMasked"
  | "methodDeviation"
  | "autonomyChanged";

/** Where an observation comes from (D57); observations recorded before 2026-10-25 are `unknown`. */
export type ObservationSource =
  | { readonly kind: "run"; readonly runId: string }
  | { readonly kind: "inboxItem"; readonly inboxItemId: string }
  | { readonly kind: "home"; readonly conversationId: string }
  | { readonly kind: "user"; readonly userId: string }
  | { readonly kind: "unknown" };

export type Observation = {
  readonly id: ObservationId;
  readonly workspaceId: WorkspaceId;
  /** The run it happened in; null for observations about a standard itself, such as an autonomy change. */
  readonly runId: RunId | null;
  /** The standard it is about; null only for observations recorded before 2026-10-25 outside any run. */
  readonly standardId: StandardId | null;
  readonly kind: ObservationKind;
  readonly detail: JsonObject;
  readonly source: ObservationSource;
  /** The line it rests on, quoted (D57). */
  readonly quote: string | null;
  readonly createdAt: string;
};

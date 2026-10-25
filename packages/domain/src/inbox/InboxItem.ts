import type { CapabilityId, InboxItemId, RunId, UserId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { GrantDuration } from "../capabilities/Grant.ts";
import type { JsonObject } from "../json/Json.ts";
import type { InboxAnswer } from "./InboxAnswer.ts";

export type InboxPayload =
  | {
      readonly kind: "question";
      readonly question: string;
      /** Short labels the user can pick; picking one fills the reply, which the user may still edit. */
      readonly options: readonly string[];
      /** false when only one of the options is an acceptable answer. Absent on items from before 2026-10-25, which allowed free text. */
      readonly allowFreeText?: boolean;
    }
  | {
      readonly kind: "approval";
      readonly capabilityId: CapabilityId;
      readonly target: string;
      readonly arguments: JsonObject;
      readonly editableFields: readonly string[];
      readonly durations: readonly GrantDuration[];
    }
  | { readonly kind: "review"; readonly summary: string; readonly changedFileCount: number }
  | { readonly kind: "escalation"; readonly reason: string };

export type InboxPayloadKind = InboxPayload["kind"];

export type InboxOrigin =
  | { readonly kind: "agentQuestion"; readonly taskId: string }
  | { readonly kind: "runInput" }
  | { readonly kind: "capabilityApproval"; readonly taskId: string }
  | { readonly kind: "runReview" };

/**
 * Why an item stopped waiting (D72). Items of a run close with the run; only a person answers or dismisses one.
 * `repliedInRun`: a run waiting for input was answered in its chat instead of in the inbox.
 */
export type InboxClosedReason = "answered" | "repliedInRun" | "runStopped" | "runFailed" | "runDeleted" | "dismissed";

export type InboxAutomaticCloseReason = Exclude<InboxClosedReason, "answered">;

export type InboxItemState =
  | { readonly status: "open" }
  | {
      readonly status: "answered";
      readonly answer: InboxAnswer;
      readonly answeredBy: UserId;
      readonly answeredAt: string;
    }
  | { readonly status: "closed"; readonly reason: InboxAutomaticCloseReason; readonly closedAt: string };

export type InboxItem = {
  readonly id: InboxItemId;
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId | null;
  readonly origin: InboxOrigin;
  readonly title: string;
  readonly isBlocking: boolean;
  readonly payload: InboxPayload;
  readonly state: InboxItemState;
  readonly createdAt: string;
};

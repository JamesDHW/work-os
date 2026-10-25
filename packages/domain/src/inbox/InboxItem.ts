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
  | { readonly kind: "escalation"; readonly reason: string }
  /** Something a trigger saw under `observe` autonomy (D55), or a note a run or the Home agent left: nothing waits on it. */
  | { readonly kind: "fyi"; readonly text: string; readonly url: string | null };

export type InboxItemKind = InboxPayload["kind"];

export type InboxOrigin =
  | { readonly kind: "agentQuestion"; readonly taskId: string }
  | { readonly kind: "runInput" }
  | { readonly kind: "capabilityApproval"; readonly taskId: string }
  | { readonly kind: "runReview" }
  | { readonly kind: "triggerObserved"; readonly triggerId: string }
  /** An FYI a run or the Home agent raised with workos.inbox.note: nothing waits on it. */
  | { readonly kind: "agentNote" };

export type InboxItemState =
  | { readonly status: "open" }
  | {
      readonly status: "answered";
      readonly answer: InboxAnswer;
      readonly answeredBy: UserId;
      readonly answeredAt: string;
    }
  | { readonly status: "withdrawn" };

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

import type { CapabilityCall } from "@work-os/domain/capabilities/CapabilityCall";
import type { GrantDuration } from "@work-os/domain/capabilities/Grant";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import { HOME_STANDARD_ID } from "@work-os/domain/home/home.constants";
import { toGrantId, toStandardId, type UserId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import { describeCorrections } from "@work-os/domain/observations/describeCorrections";
import { QUOTE_LIMIT } from "@work-os/domain/observations/observations.constants";
import type { InboxItem, InboxItemState } from "@work-os/domain/inbox/InboxItem";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CapabilityImplementation } from "../capabilities/CapabilityRegistry.ts";
import type { GrantStore } from "../capabilities/GrantStore.ts";
import type { InboxStore } from "../inbox/InboxStore.ts";
import type { InboxWaiters } from "../inbox/InboxWaiters.ts";
import type { OpenInboxItem } from "../inbox/openInboxItem.ts";
import type { RecordObservation } from "../observations/recordObservation.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";

export type HomeApprovalRequest = {
  readonly conversation: HomeConversation;
  readonly capability: CapabilityImplementation;
  readonly taskId: string;
  readonly call: CapabilityCall;
  readonly durations: readonly GrantDuration[];
};

export type HomeApproval =
  | { readonly kind: "approved"; readonly call: CapabilityCall; readonly approvedBy: UserId }
  | { readonly kind: "refused"; readonly message: string };

type SeekHomeApprovalDependencies = {
  readonly inboxStore: Pick<InboxStore, "findInboxItemByTask">;
  readonly inboxWaiters: Pick<InboxWaiters, "waitForClose">;
  readonly openInboxItem: OpenInboxItem;
  readonly grantStore: Pick<GrantStore, "createGrant">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
  readonly recordObservation: RecordObservation;
};

export type SeekHomeApproval = (request: HomeApprovalRequest) => Promise<HomeApproval | WorkOsError>;

// The approval item is the proposal (D10): the person can edit the arguments before approving. It has no run, so it
// only blocks the Home conversation, which waits here until the item closes.
export const createSeekHomeApproval = (dependencies: SeekHomeApprovalDependencies): SeekHomeApproval => {
  return async (request) => {
    const state = await waitForDecision(dependencies, request);
    if (state instanceof WorkOsError) return state;
    if (state.status !== "answered") return { kind: "refused", message: "The proposal was withdrawn." };
    if (state.answer.kind !== "approve") return { kind: "refused", message: `The user turned the proposal down. ${rejectionReason(state)}`.trim() };

    const call = { ...request.call, arguments: { ...request.call.arguments, ...state.answer.editedArguments } };
    await recordHomeCorrections(dependencies, request, state.answer.editedArguments ?? {}, state.answeredBy);
    if (state.answer.duration === "standard") {
      const grant = await dependencies.grantStore.createGrant({
        id: toGrantId(dependencies.randomSource.createId()),
        workspaceId: request.conversation.workspaceId,
        capabilityId: call.capabilityId,
        target: call.target,
        scope: { kind: "standard", standardId: call.standardId },
        createdBy: state.answeredBy,
        createdAt: dependencies.clock.now(),
      });
      if (grant instanceof WorkOsError) return grant;
    }
    return { kind: "approved", call, approvedBy: state.answeredBy };
  };
};

// A person editing the Home agent's draft (a memory note, a trigger, a routing rule) is a correction of the Home
// standard, with the conversation as its source (D57).
const recordHomeCorrections = async (dependencies: SeekHomeApprovalDependencies, request: HomeApprovalRequest, edited: JsonObject, userId: UserId): Promise<undefined> => {
  const corrections = describeCorrections(request.call.arguments, edited);
  if (corrections.length === 0) return undefined;

  return dependencies.recordObservation({
    workspaceId: request.conversation.workspaceId,
    runId: null,
    standardId: toStandardId(HOME_STANDARD_ID),
    kind: "humanCorrection",
    detail: { capabilityId: request.call.capabilityId, target: request.call.target, corrections: corrections.map((correction) => ({ ...correction })), userId },
    source: { kind: "home", conversationId: request.conversation.conversationId },
    quote: corrections.map((correction) => `${correction.field}: ${JSON.stringify(correction.after)}`).join("\n").slice(0, QUOTE_LIMIT),
  });
};

const waitForDecision = async (dependencies: SeekHomeApprovalDependencies, request: HomeApprovalRequest): Promise<InboxItemState | WorkOsError> => {
  const existing = await dependencies.inboxStore.findInboxItemByTask(request.taskId);
  if (existing instanceof WorkOsError) return existing;
  const isAlreadyClosed = existing !== null && existing.state.status !== "open";
  if (isAlreadyClosed) return existing.state;

  const inboxItem = await findOrOpenProposal(dependencies, request, existing);
  if (inboxItem instanceof WorkOsError) return inboxItem;

  return dependencies.inboxWaiters.waitForClose(inboxItem.id);
};

const findOrOpenProposal = async (dependencies: SeekHomeApprovalDependencies, request: HomeApprovalRequest, existing: InboxItem | null) => {
  if (existing !== null) return existing;

  return openProposal(dependencies, request);
};

const openProposal = async (dependencies: SeekHomeApprovalDependencies, request: HomeApprovalRequest) => {
  const { call, capability } = request;
  return dependencies.openInboxItem({
    workspaceId: request.conversation.workspaceId,
    runId: null,
    origin: { kind: "capabilityApproval", taskId: request.taskId },
    title: `Home agent: ${call.capabilityId} on ${call.target}?`,
    isBlocking: true,
    payload: {
      kind: "approval",
      capabilityId: call.capabilityId,
      target: call.target,
      arguments: call.arguments,
      editableFields: capability.definition.editableFields,
      durations: request.durations,
    },
  });
};

const rejectionReason = (state: Extract<InboxItemState, { readonly status: "answered" }>): string => {
  return state.answer.kind === "reject" ? (state.answer.reason ?? "") : "";
};

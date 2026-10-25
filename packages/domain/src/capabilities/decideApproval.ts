import type { GrantId } from "../identifiers/Identifiers.ts";
import type { Autonomy } from "../standards/Autonomy.ts";
import type { CapabilityCall } from "./CapabilityCall.ts";
import type { CapabilityDefinition } from "./CapabilityDefinition.ts";
import { IRREVERSIBLE_DURATIONS, REVERSIBLE_DURATIONS } from "./decideApproval.constants.ts";
import { findMatchingGrant } from "./findMatchingGrant.ts";
import type { Grant, GrantDuration } from "./Grant.ts";

export type ApprovalDecision =
  | { readonly kind: "allow"; readonly reason: "read" }
  | { readonly kind: "allow"; readonly reason: "grant"; readonly grantId: GrantId }
  | { readonly kind: "allow"; readonly reason: "trusted" }
  | { readonly kind: "ask"; readonly durations: readonly GrantDuration[] };

export const decideApproval = (
  capability: CapabilityDefinition,
  call: CapabilityCall,
  grants: readonly Grant[],
  autonomy: Autonomy,
): ApprovalDecision => {
  switch (capability.effect) {
    case "read":
      return { kind: "allow", reason: "read" };
    case "irreversible":
      return { kind: "ask", durations: IRREVERSIBLE_DURATIONS };
    case "reversible":
      return decideReversibleApproval(call, grants, autonomy);
    default:
      return capability.effect satisfies never;
  }
};

// Below supervised every write asks and no earlier grant counts; trusted work makes reversible writes on its own.
const decideReversibleApproval = (call: CapabilityCall, grants: readonly Grant[], autonomy: Autonomy): ApprovalDecision => {
  switch (autonomy) {
    case "observe":
    case "draft":
      return { kind: "ask", durations: IRREVERSIBLE_DURATIONS };
    case "supervised":
      return decideSupervisedApproval(call, grants);
    case "trusted":
      return { kind: "allow", reason: "trusted" };
    default:
      return autonomy satisfies never;
  }
};

const decideSupervisedApproval = (call: CapabilityCall, grants: readonly Grant[]): ApprovalDecision => {
  const matchingGrant = findMatchingGrant(call, grants);
  if (matchingGrant !== undefined) return { kind: "allow", reason: "grant", grantId: matchingGrant.id };

  return { kind: "ask", durations: REVERSIBLE_DURATIONS };
};

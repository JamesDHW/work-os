import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { RoutingRule } from "@work-os/domain/routing/RoutingRule";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

/** The approved routing rules of a workspace (D66), in name order. */
export type RoutingRuleStore = {
  readonly listRoutingRules: (workspaceId: WorkspaceId) => Promise<readonly RoutingRule[] | WorkOsError>;
};

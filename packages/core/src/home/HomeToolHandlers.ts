import type { CapabilityId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type CallHomeCapabilityInput = {
  readonly workspaceId: WorkspaceId;
  readonly taskId: string;
  readonly capabilityId: CapabilityId;
  readonly target: string;
  readonly arguments: JsonObject;
};

/** What the Home agent's tools call back into. */
export type HomeToolHandlers = {
  readonly callHomeCapability: (input: CallHomeCapabilityInput) => Promise<string | WorkOsError>;
  readonly reportHomeActivity: (workspaceId: WorkspaceId) => Promise<undefined>;
};

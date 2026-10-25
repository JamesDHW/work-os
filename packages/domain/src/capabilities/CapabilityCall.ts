import type { CapabilityId, RunId, StandardId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";

export type CapabilityCall = {
  /** null for the Home agent, which acts outside any run. */
  readonly runId: RunId | null;
  readonly standardId: StandardId;
  readonly capabilityId: CapabilityId;
  readonly target: string;
  readonly arguments: JsonObject;
};

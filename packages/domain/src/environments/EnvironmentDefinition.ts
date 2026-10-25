import type { EnvironmentId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";
import type { HostGroups } from "../egress/HostGroups.ts";
import type { PolicyTest } from "../egress/PolicyTest.ts";

export type EnvironmentDefinition = {
  readonly id: EnvironmentId;
  readonly devcontainer: JsonObject;
  readonly egress: readonly string[];
  /** File names whose values the gateway masks in this environment's runs (D67). */
  readonly secretFiles: readonly string[];
  /** Whether the gateway decrypts HTTPS to mask inside it; off until it is verified with Docker (D69). */
  readonly inspectTls: boolean;
  /** Host groups this environment defines for itself; they win over the workspace's of the same name (D77). */
  readonly groups: HostGroups;
  /** Expectations the editor and `work-os doctor` check against the allowlist (D77). */
  readonly tests: readonly PolicyTest[];
};

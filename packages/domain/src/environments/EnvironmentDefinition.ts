import type { EnvironmentId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";

export type EnvironmentDefinition = {
  readonly id: EnvironmentId;
  readonly devcontainer: JsonObject;
  readonly egress: readonly string[];
  /** File names whose values the gateway masks in this environment's runs (D67). */
  readonly secretFiles: readonly string[];
  /** Whether the gateway decrypts HTTPS to mask inside it; off until it is verified with Docker (D69). */
  readonly inspectTls: boolean;
};

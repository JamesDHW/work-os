import type { EnvironmentId, StandardId } from "../identifiers/Identifiers.ts";
import type { Check } from "../standards/Standard.ts";

/**
 * A standard bound to a project with the project's own parameters (D73). The standard stays workspace-level; a binding
 * only says how this project runs it. Absent parameters fall back to the standard's or the project's.
 */
export type StandardBinding = {
  readonly standardId: StandardId;
  /** Replaces the standard's checks for this project, such as the repository's own test and lint commands. */
  readonly checks: readonly Check[] | null;
  /** Hosts (or `group:<name>`) allowed in addition to the environment's and the standard's. */
  readonly egress: readonly string[];
  /** Overrides the project's environment for runs of this standard. */
  readonly environmentId: EnvironmentId | null;
  /** Criteria that hold only in this project, added under the standard's. */
  readonly criteria: string | null;
};

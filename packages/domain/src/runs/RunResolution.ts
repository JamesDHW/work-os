/** Where each of a run's settings came from (D73): the standard, the project, or the project's binding of the standard. */
export type RunResolution = {
  /** Whether the project binds the standard; an unbound standard runs with the standard's and the project's settings. */
  readonly isBound: boolean;
  readonly checks: "standard" | "binding";
  readonly environment: "project" | "binding";
  readonly criteria: "standard" | "standardAndBinding";
  /** Each allowed host or group, by the first place that allows it. */
  readonly egress: Readonly<Record<string, "environment" | "standard" | "binding">>;
  /** `group:<name>` entries no group defines (D77); a run is not started with any. */
  readonly unknownGroups: readonly string[];
};

import type { AgentId, CapabilityId, EnvironmentId, ProjectId, RunId, RunnerId, StandardId } from "../identifiers/Identifiers.ts";
import type { ModelReference } from "../agents/ModelReference.ts";
import type { ThinkingLevel } from "../agents/AgentPreset.ts";
import type { JsonObject } from "../json/Json.ts";
import type { PackageVersion } from "../packages/PackageSummary.ts";
import type { Autonomy } from "../standards/Autonomy.ts";
import type { Check, ReviewPolicy } from "../standards/Standard.ts";
import type { RunResolution } from "./RunResolution.ts";
import type { RunTrigger } from "./RunTrigger.ts";

export type RunSpec = {
  readonly runId: RunId;
  readonly prompt: string;
  readonly project: {
    readonly id: ProjectId;
    readonly runnerId: RunnerId;
    readonly path: string;
  };
  readonly standard: {
    readonly id: StandardId;
    readonly packageRevision: string;
    readonly criteria: string;
    readonly method: string;
    readonly checks: readonly Check[];
    readonly review: ReviewPolicy;
    /** Absent in runs recorded before 2026-10-25, which ran supervised. */
    readonly autonomy?: Autonomy;
  };
  readonly agent: {
    readonly id: AgentId;
    readonly model: ModelReference;
    readonly thinkingLevel: ThinkingLevel;
    readonly instructions: string;
  };
  readonly skills: readonly string[];
  /** Each skill's one-line description, so the agent knows which to load (D38); absent before phase 2 §7. */
  readonly skillDescriptions?: Readonly<Record<string, string>>;
  readonly capabilities: readonly CapabilityId[];
  readonly environment: {
    readonly id: EnvironmentId;
    readonly devcontainer: JsonObject;
    readonly egress: readonly string[];
    /** Absent in runs recorded before phase 2 §4; the defaults then apply. */
    readonly secretFiles?: readonly string[];
    readonly inspectTls?: boolean;
  };
  /** Absent in runs recorded before 2026-10-25, which were all started by hand. */
  readonly trigger?: RunTrigger;
  /** The package chain the run's definitions came from, lowest precedence first; absent before phase 2 §7. */
  readonly packages?: readonly PackageVersion[];
  /** Where the checks, environment, criteria and egress came from (D73); absent before phase 3. */
  readonly resolution?: RunResolution;
};

import type { SecretProtection } from "@work-os/domain/egress/SecretProtection";
import type { RunId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import type { CommandOutcome } from "@work-os/domain/runners/RunnerResult";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type PrepareEnvironmentInput = {
  readonly runId: RunId;
  readonly workspaceId?: WorkspaceId | undefined;
  readonly projectPath: string;
  readonly devcontainer: JsonObject;
  readonly egress: readonly string[];
  readonly secretProtection?: SecretProtection | undefined;
};

export type ExecInput = {
  readonly runId: RunId;
  readonly command: string;
  readonly stdin?: string | undefined;
  readonly cwd?: string | undefined;
  readonly timeoutSeconds: number;
  readonly onOutput: (chunk: string) => void;
};

export type EnvironmentDriver = {
  readonly prepare: (input: PrepareEnvironmentInput) => Promise<string | WorkOsError>;
  readonly exec: (input: ExecInput) => Promise<CommandOutcome | WorkOsError>;
  readonly stop: (runId: RunId) => Promise<WorkOsError | undefined>;
  /** D79: removes the environments of runs not in the list; returns the runs whose environments it removed. */
  readonly sweep: (activeRunIds: readonly RunId[]) => Promise<readonly RunId[] | WorkOsError>;
};

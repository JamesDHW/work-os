import type { RunId, StandardId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { ModelCall, UsageTotals } from "@work-os/domain/models/ModelCall";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type ProviderUsage = UsageTotals & { readonly provider: string };
export type RunUsage = UsageTotals & { readonly runId: RunId };
export type StandardUsage = UsageTotals & { readonly standardId: StandardId; readonly runCount: number };

export type UsageStore = {
  /** Calls already recorded (same id) are kept as they were. */
  readonly recordModelCalls: (calls: readonly ModelCall[]) => Promise<WorkOsError | undefined>;
  readonly listRunCalls: (runId: RunId) => Promise<readonly ModelCall[] | WorkOsError>;
  readonly totalsByRun: (workspaceId: WorkspaceId) => Promise<readonly RunUsage[] | WorkOsError>;
  readonly totalsByProvider: (workspaceId: WorkspaceId, since: string) => Promise<readonly ProviderUsage[] | WorkOsError>;
  readonly totalsByStandard: (workspaceId: WorkspaceId) => Promise<readonly StandardUsage[] | WorkOsError>;
};

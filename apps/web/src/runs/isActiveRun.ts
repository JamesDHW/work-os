import type { RunSummary } from "#web/api/apiTypes.ts";
import { ACTIVE_RUN_STATUSES } from "./runs.constants.ts";

export const isActiveRun = (run: Pick<RunSummary, "state">): boolean => ACTIVE_RUN_STATUSES.has(run.state.status);

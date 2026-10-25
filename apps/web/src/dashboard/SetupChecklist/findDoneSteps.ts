import type { ModelSummary, Project, Runner, RunSummary } from "../../api/apiTypes.ts";
import type { SetupStepId } from "../dashboard.constants.ts";

export type SetupState = {
  readonly models: readonly ModelSummary[];
  readonly runners: readonly Runner[];
  readonly projects: readonly Project[];
  readonly runs: readonly RunSummary[];
};

export const findDoneSteps = (state: SetupState): ReadonlySet<SetupStepId> => {
  const checks: readonly (readonly [SetupStepId, boolean])[] = [
    ["model", state.models.length > 0],
    ["machine", state.runners.length > 0],
    ["project", state.projects.length > 0],
    ["run", state.runs.length > 0],
  ];
  return new Set(checks.filter(([, isDone]) => isDone).map(([stepId]) => stepId));
};

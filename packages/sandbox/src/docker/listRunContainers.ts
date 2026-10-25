import { toRunId, type RunId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { RUN_LABEL } from "../sandbox.constants.ts";
import { runDockerExpectingSuccess } from "./runDocker.ts";

export type RunContainer = {
  readonly containerId: string;
  readonly runId: RunId;
};

const toRunContainer = (line: string): readonly RunContainer[] => {
  const [containerId = "", runId = ""] = line.split("\t");
  if (containerId.length === 0) return [];
  if (runId.length === 0) return [];
  return [{ containerId, runId: toRunId(runId) }];
};

/** Every run container on this machine, running or stopped (D79), by its work-os.run label; the gateway has none. */
export const listRunContainers = async (runId?: RunId): Promise<readonly RunContainer[] | WorkOsError> => {
  const filter = runId === undefined ? RUN_LABEL : `${RUN_LABEL}=${runId}`;
  const listed = await runDockerExpectingSuccess(["ps", "--all", "--filter", `label=${filter}`, "--format", `{{.ID}}\t{{.Label "${RUN_LABEL}"}}`]);
  if (listed instanceof WorkOsError) return listed;
  return listed.split("\n").flatMap(toRunContainer);
};

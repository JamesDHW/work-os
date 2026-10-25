import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EgressController } from "../egress/EgressController.ts";
import type { RunContainer } from "./listRunContainers.ts";
import { runDockerExpectingSuccess } from "./runDocker.ts";

/** Takes the container off the gateway's allowlist, then removes it, stopped or not. */
export const removeRunContainer = async (egressController: Pick<EgressController, "revoke">, container: RunContainer): Promise<WorkOsError | undefined> => {
  await egressController.revoke(container.containerId);
  const removed = await runDockerExpectingSuccess(["rm", "--force", container.containerId]);
  return removed instanceof WorkOsError ? removed : undefined;
};

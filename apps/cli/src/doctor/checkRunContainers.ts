import { WorkOsError } from "@work-os/shared/WorkOsError";

import { RUN_CONTAINER_LABEL } from "../cli.constants.ts";
import { runCommand } from "../runCommand.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";
import { describeRunContainers } from "./describeRunContainers.ts";

/** D79: the run containers on this machine, running or not; the server removes those of ended runs every ten minutes. */
export const checkRunContainers = async (): Promise<DoctorCheck> => {
  const listed = await runCommand("docker", ["ps", "--all", "--filter", `label=${RUN_CONTAINER_LABEL}`, "--format", `{{.Label "${RUN_CONTAINER_LABEL}"}}\t{{.Status}}`]);
  if (listed instanceof WorkOsError) return { name: "Run containers", status: "ok", detail: "none (Docker is not installed)" };
  if (listed.exitCode !== 0) return { name: "Run containers", status: "ok", detail: "not checked: Docker is not running" };
  return describeRunContainers(listed.output);
};

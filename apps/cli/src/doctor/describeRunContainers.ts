import type { DoctorCheck } from "./DoctorCheck.ts";

/** `docker ps` lines of run id and status, as one check listing each container. */
export const describeRunContainers = (output: string): DoctorCheck => {
  const lines = output.split("\n").filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { name: "Run containers", status: "ok", detail: "none" };

  const containers = lines.map((line) => {
    const [runId = "", status = ""] = line.split("\t");
    return `run ${runId}: ${status}`;
  });
  return { name: "Run containers", status: "ok", detail: `${String(lines.length)}\n    ${containers.join("\n    ")}` };
};

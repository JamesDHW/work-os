import { WorkOsError } from "@work-os/shared/WorkOsError";

import { EGRESS_GATEWAY_CONTAINER, EGRESS_GATEWAY_IMAGE } from "../cli.constants.ts";
import { runCommand } from "../runCommand.ts";
import type { DoctorCheck } from "./DoctorCheck.ts";

export const checkDocker = async (): Promise<DoctorCheck> => {
  const version = await runCommand("docker", ["version", "--format", "{{.Server.Version}}"]);
  if (version instanceof WorkOsError) return { name: "Docker", status: "warn", detail: "not installed. Runs need Docker (or WORK_OS_RUNNER_DRIVER=unsafeHost for trusted work)." };
  if (version.exitCode !== 0) return { name: "Docker", status: "warn", detail: "installed but not running. Start Docker Desktop." };

  return { name: "Docker", status: "ok", detail: `engine ${version.output}` };
};

export const checkEgressImage = async (): Promise<DoctorCheck> => {
  const image = await runCommand("docker", ["image", "inspect", "--format", "{{.Id}}", EGRESS_GATEWAY_IMAGE]);
  const isPresent = !(image instanceof WorkOsError) && image.exitCode === 0;
  if (!isPresent) return { name: "Egress gateway image", status: "warn", detail: `${EGRESS_GATEWAY_IMAGE} is missing. Build it with: work-os setup (or pnpm egress:image)` };

  return { name: "Egress gateway image", status: "ok", detail: EGRESS_GATEWAY_IMAGE };
};

/**
 * D67: the running gateway always masks protected secrets in plain HTTP; it can mask inside HTTPS only with openssl
 * in its image (to mint certificates), and only for environments that set customizations.workos.inspectTls.
 */
export const checkSecretMasking = async (): Promise<DoctorCheck> => {
  const running = await runCommand("docker", ["inspect", "--format", "{{.State.Running}}", EGRESS_GATEWAY_CONTAINER]);
  const isRunning = !(running instanceof WorkOsError) && running.output.trim() === "true";
  if (!isRunning) return { name: "Secret masking", status: "warn", detail: "the egress gateway is not running; it starts with the runner's first Docker run." };

  const openssl = await runCommand("docker", ["exec", EGRESS_GATEWAY_CONTAINER, "sh", "-c", "command -v openssl"]);
  const canInspect = !(openssl instanceof WorkOsError) && openssl.exitCode === 0;
  if (!canInspect) return { name: "Secret masking", status: "warn", detail: "plain HTTP only: the gateway image has no openssl, so HTTPS cannot be inspected. Rebuild it with pnpm egress:image." };

  return { name: "Secret masking", status: "ok", detail: "plain HTTP always; HTTPS for environments with customizations.workos.inspectTls." };
};

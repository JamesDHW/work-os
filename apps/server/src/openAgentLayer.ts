import type { ServerConfig } from "@work-os/config/ServerConfig";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import type { RunToolHandlers } from "@work-os/core/runs/RunToolHandlers";
import type { Logger } from "@work-os/core/system/Logger";
import { openAgentHarness, type AgentHarness } from "@work-os/harness/openAgentHarness";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ServerContext } from "./ServerContext.ts";

export type AgentLayerHandlers = {
  readonly handlers: RunToolHandlers;
  readonly homeHandlers: HomeToolHandlers;
};

export const openAgentLayer = async (config: ServerConfig, context: ServerContext, toolHandlers: AgentLayerHandlers, logger: Logger): Promise<AgentHarness | WorkOsError> =>
  openAgentHarness({ storage: { kind: "file", path: `${config.dataDirectory}/durable.sqlite` }, models: context.modelCatalogue.models, ...toolHandlers, logger });

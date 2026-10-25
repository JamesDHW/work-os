import { createChangeConversationSettings } from "@work-os/core/conversations/changeConversationSettings";
import { createSaveStandard } from "@work-os/core/catalogue/saveStandard";
import { createReadStandardInsight } from "@work-os/core/insight/readStandardInsight";
import { createAdoptProjectFiles } from "@work-os/core/projects/adoptProjectFiles";
import { createUpdateProject } from "@work-os/core/projects/updateProject";
import { createUpgradeWorkspaces } from "@work-os/core/workspaces/upgradeWorkspaces";
import { serve } from "@hono/node-server";
import type { ServerConfig } from "@work-os/config/ServerConfig";
import type { Logger } from "@work-os/core/system/Logger";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { composeApiServices } from "./composeApiServices.ts";
import { composeHomeOperations } from "./composeHomeOperations.ts";
import { composeHomeToolHandlers } from "./composeHomeToolHandlers.ts";
import { composeRunOperations } from "./composeRunOperations.ts";
import { composeRunToolHandlers } from "./composeRunToolHandlers.ts";
import { composeSharedOperations } from "./composeSharedOperations.ts";
import { composeTriggerOperations } from "./composeTriggerOperations.ts";
import { startScheduler, type Scheduler } from "./startScheduler.ts";
import { createRootApp, type RootApp } from "./createRootApp.ts";
import { openAgentLayer } from "./openAgentLayer.ts";
import { openServerContext } from "./openServerContext.ts";
import { announceSetupCode } from "./announceSetupCode.ts";
import { createSignInCodes } from "./createSignInCodes.ts";
import { isLoopbackHost } from "./isLoopbackHost.ts";
import { RELYING_PARTY_NAME, SERVER_VERSION } from "./server.constants.ts";

export type RunningServer = {
  readonly close: () => Promise<undefined>;
};

export type ComposedServer = RootApp & {
  readonly resumeActiveRuns: () => Promise<WorkOsError | undefined>;
  readonly startBackgroundWork: () => Scheduler;
  readonly close: () => Promise<undefined>;
};

export const startServer = async (config: ServerConfig, logger: Logger): Promise<RunningServer | WorkOsError> => {
  const composed = await composeServer(config, logger);
  if (composed instanceof WorkOsError) return composed;

  const server = serve({ fetch: composed.app.fetch, port: config.port, hostname: config.host });
  composed.injectWebSocket(server);
  logger.info("work-os server listening.", { url: `http://${config.host}:${config.port}`, publicOrigin: config.publicOrigin });
  await composed.resumeActiveRuns();
  const scheduler = composed.startBackgroundWork();

  const close = async (): Promise<undefined> => {
    scheduler.stop();
    server.close();
    return composed.close();
  };
  return { close };
};

export const composeServer = async (config: ServerConfig, logger: Logger): Promise<ComposedServer | WorkOsError> => {
  const opened = await openServerContext(config, logger);
  if (opened instanceof WorkOsError) return opened;

  const { context } = opened;
  const adoptProjectFiles = createAdoptProjectFiles({ projectRows: context.projectRows, projectFiles: context.projectFileStore, connectionStore: context.stores.connectionStore });
  const upgraded = await createUpgradeWorkspaces({ ...context.stores, workspacePackages: context.workspacePackages, adoptProjectFiles, logger })();
  if (upgraded instanceof WorkOsError) return upgraded;

  const shared = composeSharedOperations(context);
  const toolHandlers = { handlers: composeRunToolHandlers(context, shared), homeHandlers: composeHomeToolHandlers(context, shared) };
  const agent = await openAgentLayer(config, context, toolHandlers, logger);
  if (agent instanceof WorkOsError) return agent;

  const changeConversationSettings = createChangeConversationSettings({ agentRuntime: agent.agentRuntime, modelCatalogue: context.modelCatalogue.catalogue });
  const runs = composeRunOperations(context, shared, agent.agentRuntime, changeConversationSettings);
  const home = composeHomeOperations(context, agent.agentRuntime, changeConversationSettings);
  const triggers = composeTriggerOperations(config, context, shared, runs.startRun);
  const { stores } = context;
  const workspacePackages = context.workspacePackages;
  context.workosOperations.provide({
    startRun: runs.startRun,
    ...stores,
    recordWorkOsSignal: shared.recordWorkOsSignal,
    workspacePackages,
    triggers,
    saveStandard: createSaveStandard({ workspacePackages, recordObservation: shared.recordObservation, eventBus: context.eventBus }),
    readStandardInsight: createReadStandardInsight({ ...stores, workspacePackages, clock: context.clock }),
    readStandard: workspacePackages.readStandard,
    updateProject: createUpdateProject({ ...stores, workspacePackages, eventBus: context.eventBus }),
  });
  const setupCode = await announceSetupCode({ config, context });
  const origin = new URL(config.publicOrigin);
  const settings = {
    publicOrigin: origin.origin,
    relyingPartyId: origin.hostname,
    relyingPartyName: RELYING_PARTY_NAME,
    isSecureCookie: origin.protocol === "https:",
    serverVersion: SERVER_VERSION,
    isDevAutoSignIn: config.isDevAutoSignIn && isLoopbackHost(config.host),
  };
  const services = composeApiServices({ context, shared, runs, home, triggers, settings, readSetupCode: () => setupCode, signInCodes: createSignInCodes(config.signInCodeFile) });
  const close = async (): Promise<undefined> => {
    await agent.close();
    opened.close();
    return undefined;
  };
  const sweepEnvironments = async (): Promise<undefined> => {
    await Promise.all(context.runnerHub.listOnlineRunnerIds().map(async (runnerId) => shared.sweepRunnerEnvironments(runnerId)));
    return undefined;
  };
  const startBackgroundWork = (): Scheduler => startScheduler({ triggers, sweepEnvironments, clock: context.clock, logger, tickSeconds: config.schedulerTickSeconds });
  return { ...createRootApp(services, config.webDistDirectory), resumeActiveRuns: runs.resumeActiveRuns, startBackgroundWork, close };
};

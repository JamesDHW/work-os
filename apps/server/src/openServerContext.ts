import { DEFAULT_MODEL } from "@work-os/config/config.constants";
import type { ServerConfig } from "@work-os/config/ServerConfig";
import { createEventBus } from "@work-os/core/events/eventBus.state";
import { createInboxWaiters } from "@work-os/core/inbox/inboxWaiters.state";
import { createEnsurePushKeys } from "@work-os/core/notifications/ensurePushKeys";
import { createPairingCodes } from "@work-os/core/runners/pairingCodes.state";
import { createRunnerHub } from "@work-os/core/runners/createRunnerHub";
import type { Logger } from "@work-os/core/system/Logger";
import { toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { chooseDefaultModel } from "@work-os/domain/models/chooseDefaultModel";
import { openDatabase } from "@work-os/db/openDatabase";
import { createWorkspacePackages } from "@work-os/package-store/createWorkspacePackages";
import { createCapabilityRegistry } from "@work-os/package-store/extensions/createCapabilityRegistry";
import { createSettingsAgendaStore } from "@work-os/core/agenda/createSettingsAgendaStore";
import { createConnectionKindRegistry } from "@work-os/package-store/extensions/createConnectionKindRegistry";
import { createTriggerSourceRegistry } from "@work-os/package-store/extensions/createTriggerSourceRegistry";
import { createProjectKnowledge } from "@work-os/package-store/projects/createProjectKnowledge";
import { createProjectFiles } from "@work-os/package-store/projects/createProjectFiles";
import { createFileBackedProjectStore } from "@work-os/core/projects/createFileBackedProjectStore";
import { createRoutingRules } from "@work-os/package-store/routing/createRoutingRules";
import { openSpeechModel } from "./openSpeechModel.ts";
import { createTextModel } from "@work-os/harness/models/createTextModel";
import { createPushSender } from "@work-os/push/createPushSender";
import { generatePushKeys } from "@work-os/push/generatePushKeys";
import { createRandomSource } from "@work-os/secrets/createRandomSource";
import { createSecretVault } from "@work-os/secrets/createSecretVault";
import { readMasterKey } from "@work-os/secrets/readMasterKey";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { mkdir } from "fs/promises";

import { composeStores } from "./composeStores.ts";
import { openModelCatalogue } from "./openModelCatalogue.ts";
import { parsePushKeys } from "./parsePushKeys.ts";
import type { ServerContext } from "./ServerContext.ts";
import { createWorkOsOperationsSlot } from "./workOsOperationsSlot.state.ts";
import { PUSH_SUBJECT_FALLBACK } from "./server.constants.ts";

export type OpenedServerContext = {
  readonly context: ServerContext;
  readonly close: () => WorkOsError | undefined;
};

export const openServerContext = async (config: ServerConfig, logger: Logger): Promise<OpenedServerContext | WorkOsError> => {
  const workspacesDirectory = `${config.dataDirectory}/workspaces`;
  const created = await tryCatchAsync(() => mkdir(workspacesDirectory, { recursive: true }));
  if (created instanceof WorkOsError) return created;

  const opened = await openDatabase(`${config.dataDirectory}/work-os.sqlite`);
  if (opened instanceof WorkOsError) return opened;

  const masterKey = readMasterKey(config.masterKey === null ? { kind: "keychain" } : { kind: "environment", encodedKey: config.masterKey });
  if (masterKey instanceof WorkOsError) return masterKey;

  const eventBus = createEventBus();
  const rowStores = composeStores(opened.database);
  const onProjectFileChanged = (workspaceId: string): void => eventBus.publish({ kind: "projectsUpdated", workspaceId: toWorkspaceId(workspaceId) });
  const projectFileStore = createProjectFiles({ workspacesDirectory, onPackageChanged: onProjectFileChanged });
  // D74: everything that reads projects sees PROJECT.md overlaid on the row.
  const stores = { ...rowStores, projectStore: createFileBackedProjectStore({ projectRows: rowStores.projectStore, projectFiles: projectFileStore, connectionStore: rowStores.connectionStore }) };
  const secretVault = createSecretVault(masterKey);
  const pushKeys = await createEnsurePushKeys({ settingsStore: stores.settingsStore, secretVault, generatePushKeys, parsePushKeys })();
  if (pushKeys instanceof WorkOsError) return pushKeys;

  const randomSource = createRandomSource();
  const clock = { now: () => new Date().toISOString() };
  const modelLayer = await openModelCatalogue({ config, modelProviderStore: stores.modelProviderStore, secretVault, clock });
  if (modelLayer instanceof WorkOsError) return modelLayer;

  const chooseWorkspaceDefaultModel = async (): Promise<string> => {
    if (config.defaultModel !== null) return config.defaultModel;

    const available = await modelLayer.modelCatalogue.catalogue.listAvailableModels();
    return chooseDefaultModel(available instanceof WorkOsError ? [] : available, DEFAULT_MODEL);
  };
  const bundledDirectory = config.bundledPackagesDirectory;
  // Packages the person added (§5.14), shared by the workspaces on this server.
  const installedDirectory = `${config.dataDirectory}/packages`;
  const workosOperations = createWorkOsOperationsSlot();
  const context: ServerContext = {
    stores,
    clock,
    randomSource,
    logger,
    eventBus,
    inboxWaiters: createInboxWaiters(),
    runnerHub: createRunnerHub({ randomSource }),
    pairingCodes: createPairingCodes({ randomSource, clock }),
    workspacePackages: createWorkspacePackages({ workspacesDirectory, bundledDirectory, installedDirectory, chooseDefaultModel: chooseWorkspaceDefaultModel }),
    capabilityRegistry: createCapabilityRegistry({
      workspacesDirectory,
      bundledDirectory,
      installedDirectory,
      onPackageChanged: (workspaceId) => eventBus.publish({ kind: "catalogueUpdated", workspaceId }),
      workosOperations: workosOperations.read,
      httpRewrites: config.httpRewrites,
    }),
    secretVault,
    pushSender: createPushSender({ keys: pushKeys, subject: pushSubject(config.publicOrigin) }),
    ...modelLayer,
    workosOperations,
    triggerSourceRegistry: createTriggerSourceRegistry({ workspacesDirectory, bundledDirectory, installedDirectory, httpRewrites: config.httpRewrites }),
    projectKnowledgeStore: createProjectKnowledge({ workspacesDirectory, onPackageChanged: (workspaceId) => eventBus.publish({ kind: "projectsUpdated", workspaceId: toWorkspaceId(workspaceId) }) }),
    textModel: createTextModel(modelLayer.modelCatalogue.models),
    speechModel: openSpeechModel(config),
    projectFileStore,
    projectRows: rowStores.projectStore,
    routingRuleStore: createRoutingRules({ workspacesDirectory }),
    agendaStore: createSettingsAgendaStore(stores.settingsStore),
    connectionKindRegistry: createConnectionKindRegistry({ workspacesDirectory, bundledDirectory, installedDirectory, httpRewrites: config.httpRewrites }),
  };
  return { context, close: opened.close };
};

const pushSubject = (publicOrigin: string): string => (publicOrigin.startsWith("https://") ? publicOrigin : PUSH_SUBJECT_FALLBACK);

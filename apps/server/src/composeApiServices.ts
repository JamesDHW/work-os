import { createTranscribeSpeech } from "@work-os/core/speech/transcribeSpeech";
import { createListStandardSignals } from "@work-os/core/insight/listStandardSignals";
import { createReadStandardInsight } from "@work-os/core/insight/readStandardInsight";
import type { ApiServices, ApiSettings } from "@work-os/api/ApiServices";
import { createSaveStandard } from "@work-os/core/catalogue/saveStandard";
import { createTestConnection } from "@work-os/core/connections/testConnection";
import { createCreateConnection } from "@work-os/core/connections/createConnection";
import { createAuthenticateSession } from "@work-os/core/identity/authenticateSession";
import { createCompleteSetup } from "@work-os/core/identity/completeSetup";
import { createIssueSession } from "@work-os/core/identity/issueSession";
import { createRegisterPasskey } from "@work-os/core/identity/registerPasskey";
import { createSignInForDevelopment } from "@work-os/core/identity/signInForDevelopment";
import { createSignInWithCode } from "@work-os/core/identity/signInWithCode";
import { createSignInWithPasskey } from "@work-os/core/identity/signInWithPasskey";
import { createSignOut } from "@work-os/core/identity/signOut";
import { createListEnvironmentRequests } from "@work-os/core/egress/listEnvironmentRequests";
import { createDismissInboxItem } from "@work-os/core/inbox/dismissInboxItem";
import { createListInbox } from "@work-os/core/inbox/listInbox";
import { createReadItemRuns } from "@work-os/core/inbox/readItemRuns";
import { createDeleteModelProvider } from "@work-os/core/models/deleteModelProvider";
import { createListModelProviders } from "@work-os/core/models/listModelProviders";
import { createReadDefaultModel } from "@work-os/core/models/readDefaultModel";
import { createReadModelTiers } from "@work-os/core/models/readModelTiers";
import { createSaveModelProvider } from "@work-os/core/models/saveModelProvider";
import { createSendTestPush } from "@work-os/core/notifications/sendTestPush";
import { createSubscribeToPush } from "@work-os/core/notifications/subscribeToPush";
import { createCreateProject } from "@work-os/core/projects/createProject";
import { createUpdateProject } from "@work-os/core/projects/updateProject";
import { createSaveProjectSettings } from "@work-os/core/projects/saveProjectSettings";
import { createAuthenticateRunner } from "@work-os/core/runners/authenticateRunner";
import { createConnectRunner } from "@work-os/core/runners/connectRunner";
import { createListRunnerFolders } from "@work-os/core/runners/listRunnerFolders";
import { createListRunners } from "@work-os/core/runners/listRunners";
import { createPairRunner } from "@work-os/core/runners/pairRunner";
import { createRecordEgressBlocked, createRecordEgressMasked } from "@work-os/core/runners/recordEgressBlocked";
import { createCreatePersonalWorkspace } from "@work-os/core/workspaces/createPersonalWorkspace";
import { createCreateWorkspace } from "@work-os/core/workspaces/createWorkspace";
import { createRenameWorkspace } from "@work-os/core/workspaces/renameWorkspace";
import { createRequireMembership } from "@work-os/core/workspaces/requireMembership";

import type { SignInCodes } from "@work-os/core/identity/SignInCodes";

import type { HomeOperations } from "./composeHomeOperations.ts";
import type { RunOperations } from "./composeRunOperations.ts";
import type { TriggerOperations } from "./composeTriggerOperations.ts";
import type { SharedOperations } from "./composeSharedOperations.ts";
import type { ServerContext } from "./ServerContext.ts";

export type ApiServicesInput = {
  readonly context: ServerContext;
  readonly shared: SharedOperations;
  readonly runs: RunOperations;
  readonly home: HomeOperations;
  readonly triggers: TriggerOperations;
  readonly settings: ApiSettings;
  readonly readSetupCode: () => string;
  readonly signInCodes: SignInCodes;
};

export const composeApiServices = (input: ApiServicesInput): ApiServices => {
  const { context, shared, runs } = input;
  const { stores, clock, randomSource, logger, eventBus } = context;
  const issueSession = createIssueSession({ ...stores, randomSource, clock });
  const createPersonalWorkspace = createCreatePersonalWorkspace({ ...stores, workspacePackages: context.workspacePackages, randomSource, clock });
  const runnerGateway = context.runnerHub;
  const readItemRuns = createReadItemRuns(stores.runStore);

  return {
    settings: input.settings,
    clock,
    logger,
    identity: {
      userStore: stores.userStore,
      completeSetup: createCompleteSetup({ ...stores, readSetupCode: input.readSetupCode, createPersonalWorkspace, issueSession, randomSource, clock }),
      authenticateSession: createAuthenticateSession({ ...stores, randomSource, clock }),
      signOut: createSignOut({ ...stores, randomSource }),
      passkeyStore: stores.passkeyStore,
      registerPasskey: createRegisterPasskey({ ...stores, clock }),
      signInWithPasskey: createSignInWithPasskey({ ...stores, issueSession }),
      signInWithCode: createSignInWithCode({ ...stores, signInCodes: input.signInCodes, issueSession, clock }),
      signInForDevelopment: createSignInForDevelopment({ ...stores, isEnabled: input.settings.isDevAutoSignIn, issueSession }),
    },
    workspaces: {
      workspaceStore: stores.workspaceStore,
      requireMembership: createRequireMembership({ ...stores }),
      createWorkspace: createCreateWorkspace({ ...stores, workspacePackages: context.workspacePackages, randomSource, clock }),
      renameWorkspace: createRenameWorkspace({ ...stores, workspacePackages: context.workspacePackages }),
    },
    runners: {
      pairingCodes: context.pairingCodes,
      pairRunner: createPairRunner({ ...stores, pairingCodes: context.pairingCodes, eventBus, randomSource, clock }),
      authenticateRunner: createAuthenticateRunner({ ...stores, randomSource }),
      connectRunner: createConnectRunner({ ...stores, runnerHub: context.runnerHub, eventBus, logger, clock, sweepRunnerEnvironments: shared.sweepRunnerEnvironments }),
      runnerHub: context.runnerHub,
      listRunners: createListRunners({ ...stores, runnerGateway }),
      listRunnerFolders: createListRunnerFolders({ ...stores, runnerGateway }),
      recordEgressBlocked: createRecordEgressBlocked({ ...stores, ...shared }),
      recordEgressMasked: createRecordEgressMasked({ ...stores, ...shared }),
    },
    projects: {
      projectStore: stores.projectStore,
      createProject: createCreateProject({ ...stores, workspacePackages: context.workspacePackages, eventBus, randomSource, clock }),
      saveProjectSettings: createSaveProjectSettings({ ...stores, eventBus }),
      updateProject: createUpdateProject({ ...stores, workspacePackages: context.workspacePackages, eventBus }),
      projectKnowledgeStore: context.projectKnowledgeStore,
      projectFileStore: context.projectFileStore,
    },
    observations: {
      observationStore: stores.observationStore,
    },
    catalogue: {
      workspacePackages: context.workspacePackages,
      capabilityRegistry: context.capabilityRegistry,
      saveStandard: createSaveStandard({ workspacePackages: context.workspacePackages, recordObservation: shared.recordObservation, eventBus }),
      listEnvironmentRequests: createListEnvironmentRequests({ ...stores }),
    },
    connections: {
      connectionStore: stores.connectionStore,
      createConnection: createCreateConnection({ ...stores, secretVault: context.secretVault, connectionKindRegistry: context.connectionKindRegistry, randomSource, clock }),
      testConnection: createTestConnection({ ...stores, secretVault: context.secretVault, connectionKindRegistry: context.connectionKindRegistry }),
      connectionKindRegistry: context.connectionKindRegistry,
    },
    runs: { runStore: stores.runStore, ...runs },
    home: input.home,
    usage: { usageStore: stores.usageStore },
    insight: {
      readStandardInsight: createReadStandardInsight({ ...stores, workspacePackages: context.workspacePackages, clock }),
      listStandardSignals: createListStandardSignals({ ...stores, clock }),
    },
    triggers: {
      ...input.triggers,
      triggerStore: stores.triggerStore,
      signalStore: stores.signalStore,
      triggerSourceRegistry: context.triggerSourceRegistry,
    },
    inbox: {
      listInbox: createListInbox({ ...stores, readItemRuns }),
      answerInboxItem: runs.answerInboxItem,
      dismissInboxItem: createDismissInboxItem({ ...stores, inboxWaiters: context.inboxWaiters, eventBus: context.eventBus, clock: context.clock, readItemRuns }),
    },
    grants: { grantStore: stores.grantStore },
    models: {
      listModelProviders: createListModelProviders({ ...stores, modelCatalogue: context.modelCatalogue.catalogue }),
      saveModelProvider: createSaveModelProvider({ ...stores, secretVault: context.secretVault, refreshModelCatalogue: context.refreshModelCatalogue, clock }),
      deleteModelProvider: createDeleteModelProvider({ ...stores, refreshModelCatalogue: context.refreshModelCatalogue }),
      listAvailableModels: context.modelCatalogue.catalogue.listAvailableModels,
      readDefaultModel: createReadDefaultModel({ workspacePackages: context.workspacePackages }),
      saveDefaultModel: context.workspacePackages.saveDefaultModel,
      saveModelTier: context.workspacePackages.saveModelTier,
      readModelTiers: createReadModelTiers({ workspacePackages: context.workspacePackages, modelCatalogue: context.modelCatalogue.catalogue }),
    },
    push: {
      publicKey: context.pushSender.publicKey,
      subscribeToPush: createSubscribeToPush({ ...stores, clock }),
      pushSubscriptionStore: stores.pushSubscriptionStore,
      sendTestPush: createSendTestPush({ ...stores, pushSender: context.pushSender }),
    },
    speech: { speechModel: context.speechModel, transcribeSpeech: createTranscribeSpeech(context.speechModel) },
    events: eventBus,
  };
};

import type { CapabilityRegistry } from "@work-os/core/capabilities/CapabilityRegistry";
import type { GrantStore } from "@work-os/core/capabilities/GrantStore";
import type { SaveStandard } from "@work-os/core/catalogue/saveStandard";
import type { WorkspacePackages } from "@work-os/core/catalogue/WorkspacePackages";
import type { SendTestPush } from "@work-os/core/notifications/sendTestPush";
import type { ConnectionStore } from "@work-os/core/connections/ConnectionStore";
import type { CreateConnection } from "@work-os/core/connections/createConnection";
import type { EventBus } from "@work-os/core/events/EventBus";
import type { AuthenticateSession } from "@work-os/core/identity/authenticateSession";
import type { CompleteSetup } from "@work-os/core/identity/completeSetup";
import type { PasskeyStore } from "@work-os/core/identity/PasskeyStore";
import type { RegisterPasskey } from "@work-os/core/identity/registerPasskey";
import type { SignInForDevelopment } from "@work-os/core/identity/signInForDevelopment";
import type { SignInWithCode } from "@work-os/core/identity/signInWithCode";
import type { SignInWithPasskey } from "@work-os/core/identity/signInWithPasskey";
import type { SignOut } from "@work-os/core/identity/signOut";
import type { UserStore } from "@work-os/core/identity/UserStore";
import type { GetHomeTranscript } from "@work-os/core/home/getHomeTranscript";
import type { SendHomeMessage } from "@work-os/core/home/sendHomeMessage";
import type { AnswerInboxItem } from "@work-os/core/inbox/answerInboxItem";
import type { ListInbox } from "@work-os/core/inbox/listInbox";
import type { DeleteModelProvider } from "@work-os/core/models/deleteModelProvider";
import type { ListModelProviders } from "@work-os/core/models/listModelProviders";
import type { ModelCatalogue } from "@work-os/core/models/ModelCatalogue";
import type { ReadDefaultModel } from "@work-os/core/models/readDefaultModel";
import type { ReadModelTiers } from "@work-os/core/models/readModelTiers";
import type { SaveModelProvider } from "@work-os/core/models/saveModelProvider";
import type { PushSubscriptionStore } from "@work-os/core/notifications/PushSubscriptionStore";
import type { SubscribeToPush } from "@work-os/core/notifications/subscribeToPush";
import type { CreateProject } from "@work-os/core/projects/createProject";
import type { UpdateProject } from "@work-os/core/projects/updateProject";
import type { SaveProjectSettings } from "@work-os/core/projects/saveProjectSettings";
import type { ProjectKnowledgeStore } from "@work-os/core/projects/ProjectKnowledgeStore";
import type { ObservationStore } from "@work-os/core/observations/ObservationStore";
import type { ProjectStore } from "@work-os/core/projects/ProjectStore";
import type { AuthenticateRunner } from "@work-os/core/runners/authenticateRunner";
import type { ConnectRunner } from "@work-os/core/runners/connectRunner";
import type { ListRunnerFolders } from "@work-os/core/runners/listRunnerFolders";
import type { ListRunners } from "@work-os/core/runners/listRunners";
import type { PairingCodes } from "@work-os/core/runners/PairingCodes";
import type { PairRunner } from "@work-os/core/runners/pairRunner";
import type { RecordEgressBlocked, RecordEgressMasked } from "@work-os/core/runners/recordEgressBlocked";
import type { RunnerHub } from "@work-os/core/runners/RunnerHub";
import type { AddRunCapability } from "@work-os/core/runs/addRunCapability";
import type { GetRunDetail } from "@work-os/core/runs/getRunDetail";
import type { RunStore } from "@work-os/core/runs/RunStore";
import type { SendRunMessage } from "@work-os/core/runs/sendRunMessage";
import type { StartRun } from "@work-os/core/runs/startRun";
import type { StopRun } from "@work-os/core/runs/stopRun";
import type { Logger } from "@work-os/core/system/Logger";
import type { CreateTrigger } from "@work-os/core/triggers/createTrigger";
import type { DeleteTrigger } from "@work-os/core/triggers/deleteTrigger";
import type { FireTriggerNow } from "@work-os/core/triggers/fireTriggerNow";
import type { ListTriggerViews } from "@work-os/core/triggers/listTriggerViews";
import type { ListStandardSignals } from "@work-os/core/insight/listStandardSignals";
import type { ReadStandardInsight } from "@work-os/core/insight/readStandardInsight";
import type { ListAgenda } from "@work-os/core/agenda/listAgenda";
import type { ConnectionKindRegistry } from "@work-os/core/connections/ConnectionKindRegistry";
import type { TestConnection } from "@work-os/core/connections/testConnection";
import type { ListSourceStatuses } from "@work-os/core/triggers/listSourceStatuses";
import type { PollSourceNow } from "@work-os/core/triggers/pollTriggerSources";
import type { ListUnroutedOrigins } from "@work-os/core/routing/listUnroutedOrigins";
import type { PreviewTrigger } from "@work-os/core/triggers/previewTrigger";
import type { SignalStore } from "@work-os/core/triggers/SignalStore";
import type { TriggerSourceRegistry } from "@work-os/core/triggers/TriggerSourceRegistry";
import type { TriggerStore } from "@work-os/core/triggers/TriggerStore";
import type { UpdateTrigger } from "@work-os/core/triggers/updateTrigger";
import type { UsageStore } from "@work-os/core/usage/UsageStore";
import type { SystemClock } from "@work-os/core/system/SystemClock";
import type { RequireMembership } from "@work-os/core/workspaces/requireMembership";
import type { WorkspaceStore } from "@work-os/core/workspaces/WorkspaceStore";

export type ApiSettings = {
  readonly publicOrigin: string;
  readonly relyingPartyId: string;
  readonly relyingPartyName: string;
  readonly isSecureCookie: boolean;
  readonly serverVersion: string;
  readonly isDevAutoSignIn: boolean;
};

export type ApiServices = {
  readonly settings: ApiSettings;
  readonly clock: SystemClock;
  readonly logger: Logger;
  readonly identity: {
    readonly userStore: Pick<UserStore, "countUsers">;
    readonly completeSetup: CompleteSetup;
    readonly authenticateSession: AuthenticateSession;
    readonly signOut: SignOut;
    readonly passkeyStore: Pick<PasskeyStore, "listPasskeysForUser">;
    readonly registerPasskey: RegisterPasskey;
    readonly signInWithPasskey: SignInWithPasskey;
    readonly signInWithCode: SignInWithCode;
    readonly signInForDevelopment: SignInForDevelopment;
  };
  readonly workspaces: {
    readonly workspaceStore: Pick<WorkspaceStore, "listWorkspacesForUser">;
    readonly requireMembership: RequireMembership;
  };
  readonly runners: {
    readonly pairingCodes: Pick<PairingCodes, "issuePairingCode">;
    readonly pairRunner: PairRunner;
    readonly authenticateRunner: AuthenticateRunner;
    readonly connectRunner: ConnectRunner;
    readonly runnerHub: Pick<RunnerHub, "receive">;
    readonly listRunners: ListRunners;
    readonly listRunnerFolders: ListRunnerFolders;
    readonly recordEgressBlocked: RecordEgressBlocked;
    readonly recordEgressMasked: RecordEgressMasked;
  };
  readonly projects: {
    readonly projectStore: Pick<ProjectStore, "listProjects" | "findProject">;
    readonly createProject: CreateProject;
    readonly saveProjectSettings: SaveProjectSettings;
    readonly updateProject: UpdateProject;
    readonly projectKnowledgeStore: Pick<ProjectKnowledgeStore, "readProjectKnowledge">;
  };
  readonly observations: {
    readonly observationStore: Pick<ObservationStore, "listObservations">;
  };
  readonly catalogue: {
    readonly workspacePackages: Pick<
      WorkspacePackages,
      "listStandards" | "readStandard" | "listAgents" | "listEnvironments" | "readStandardSettings" | "listSkills" | "saveAgent" | "saveEnvironment" | "listPackages" | "addPackage"
    >;
    readonly capabilityRegistry: Pick<CapabilityRegistry, "listCapabilities">;
    readonly saveStandard: SaveStandard;
  };
  readonly connections: {
    readonly connectionStore: Pick<ConnectionStore, "listConnections" | "deleteConnection">;
    readonly createConnection: CreateConnection;
    readonly testConnection: TestConnection;
    readonly connectionKindRegistry: ConnectionKindRegistry;
  };
  readonly runs: {
    readonly runStore: Pick<RunStore, "listRuns" | "listStandardStats">;
    readonly startRun: StartRun;
    readonly getRunDetail: GetRunDetail;
    readonly sendRunMessage: SendRunMessage;
    readonly stopRun: StopRun;
    readonly addRunCapability: AddRunCapability;
  };
  readonly triggers: {
    readonly listTriggerViews: ListTriggerViews;
    readonly createTrigger: CreateTrigger;
    readonly updateTrigger: UpdateTrigger;
    readonly deleteTrigger: DeleteTrigger;
    readonly fireTriggerNow: FireTriggerNow;
    readonly previewTrigger: PreviewTrigger;
    readonly listUnroutedOrigins: ListUnroutedOrigins;
    readonly pollSourceNow: PollSourceNow;
    readonly listSourceStatuses: ListSourceStatuses;
    readonly listAgenda: ListAgenda;
    readonly triggerStore: Pick<TriggerStore, "findTrigger" | "listFirings">;
    readonly signalStore: Pick<SignalStore, "listSignals">;
    readonly triggerSourceRegistry: TriggerSourceRegistry;
  };
  readonly usage: {
    readonly usageStore: UsageStore;
  };
  readonly insight: {
    readonly readStandardInsight: ReadStandardInsight;
    readonly listStandardSignals: ListStandardSignals;
  };
  readonly home: {
    readonly sendHomeMessage: SendHomeMessage;
    readonly getHomeTranscript: GetHomeTranscript;
  };
  readonly inbox: {
    readonly listInbox: ListInbox;
    readonly answerInboxItem: AnswerInboxItem;
  };
  readonly grants: {
    readonly grantStore: Pick<GrantStore, "listGrants" | "revokeGrant">;
  };
  readonly models: {
    readonly listModelProviders: ListModelProviders;
    readonly saveModelProvider: SaveModelProvider;
    readonly deleteModelProvider: DeleteModelProvider;
    readonly listAvailableModels: ModelCatalogue["listAvailableModels"];
    readonly readDefaultModel: ReadDefaultModel;
    readonly saveDefaultModel: WorkspacePackages["saveDefaultModel"];
    readonly saveModelTier: WorkspacePackages["saveModelTier"];
    readonly readModelTiers: ReadModelTiers;
  };
  readonly push: {
    readonly publicKey: string;
    readonly subscribeToPush: SubscribeToPush;
    readonly pushSubscriptionStore: Pick<PushSubscriptionStore, "deletePushSubscription" | "listPushSubscriptions">;
    readonly sendTestPush: SendTestPush;
  };
  readonly events: Pick<EventBus, "subscribe">;
};

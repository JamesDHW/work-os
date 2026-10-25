import type { GrantStore } from "@work-os/core/capabilities/GrantStore";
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
import type { ChangeHomeSettings } from "@work-os/core/home/changeHomeSettings";
import type { SpeechModel } from "@work-os/core/speech/SpeechModel";
import type { TranscribeSpeech } from "@work-os/core/speech/transcribeSpeech";
import type { GetHomeTranscript } from "@work-os/core/home/getHomeTranscript";
import type { SendHomeMessage } from "@work-os/core/home/sendHomeMessage";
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
import type { ProjectFileStore } from "@work-os/core/projects/ProjectFileStore";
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
import type { Logger } from "@work-os/core/system/Logger";
import type { ListStandardSignals } from "@work-os/core/insight/listStandardSignals";
import type { ReadStandardInsight } from "@work-os/core/insight/readStandardInsight";
import type { ConnectionKindRegistry } from "@work-os/core/connections/ConnectionKindRegistry";
import type { TestConnection } from "@work-os/core/connections/testConnection";
import type { UsageStore } from "@work-os/core/usage/UsageStore";
import type { SystemClock } from "@work-os/core/system/SystemClock";
import type { CreateWorkspace } from "@work-os/core/workspaces/createWorkspace";
import type { RenameWorkspace } from "@work-os/core/workspaces/renameWorkspace";
import type { RequireMembership } from "@work-os/core/workspaces/requireMembership";
import type { WorkspaceStore } from "@work-os/core/workspaces/WorkspaceStore";

import type { CatalogueServices } from "./catalogue/CatalogueServices.ts";
import type { InboxServices } from "./inbox/InboxServices.ts";
import type { RunServices } from "./runs/RunServices.ts";
import type { TriggerServices } from "./triggers/TriggerServices.ts";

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
    readonly createWorkspace: CreateWorkspace;
    readonly renameWorkspace: RenameWorkspace;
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
    readonly projectFileStore: Pick<ProjectFileStore, "readProjectFileText" | "saveProjectFileText">;
  };
  readonly observations: {
    readonly observationStore: Pick<ObservationStore, "listObservations">;
  };
  readonly catalogue: CatalogueServices;
  readonly connections: {
    readonly connectionStore: Pick<ConnectionStore, "listConnections" | "deleteConnection">;
    readonly createConnection: CreateConnection;
    readonly testConnection: TestConnection;
    readonly connectionKindRegistry: ConnectionKindRegistry;
  };
  readonly runs: RunServices;
  readonly triggers: TriggerServices;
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
    readonly changeHomeSettings: ChangeHomeSettings;
  };
  readonly inbox: InboxServices;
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
  readonly speech: {
    readonly speechModel: Pick<SpeechModel, "readStatus" | "startFetch">;
    readonly transcribeSpeech: TranscribeSpeech;
  };
  readonly events: Pick<EventBus, "subscribe">;
};

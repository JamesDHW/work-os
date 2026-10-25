import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { AgendaStore } from "../agenda/AgendaStore.ts";
import type { StoredConnection } from "../connections/Connection.ts";
import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { SecretVault } from "../connections/SecretVault.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { SettingsStore } from "../system/SettingsStore.ts";
import type { WorkspaceStore } from "../workspaces/WorkspaceStore.ts";
import type { ReceiveSignals } from "./receiveSignals.ts";
import { readSourceState, sourceStateKey, toSourceStatus, type SourceStatus } from "./sourceState.ts";
import type { TriggerSourceImplementation, TriggerSourcePollOutput, TriggerSourceRegistry } from "./TriggerSourceRegistry.ts";

type PollTriggerSourcesDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "listWorkspaceIds">;
  readonly triggerSourceRegistry: TriggerSourceRegistry;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
  readonly projectStore: Pick<ProjectStore, "listProjects">;
  readonly settingsStore: SettingsStore;
  readonly agendaStore: Pick<AgendaStore, "saveAgenda">;
  readonly secretVault: Pick<SecretVault, "openSecret">;
  readonly receiveSignals: ReceiveSignals;
  readonly logger: Logger;
  /** Replaces each source's own interval when set. */
  readonly intervalSeconds: number | null;
};

export type PollTriggerSources = (now: string) => Promise<undefined>;

export type PollSourceNow = (workspaceId: WorkspaceId, sourceId: string, now: string) => Promise<SourceStatus | WorkOsError>;

// Every source that is due polls once per workspace that has a connection of its kind. A failure is recorded on the
// source's state, logged, and the source tries again next time; it never stops the others.
export const createPollTriggerSources = (dependencies: PollTriggerSourcesDependencies): PollTriggerSources => {
  return async (now) => {
    const workspaceIds = await dependencies.workspaceStore.listWorkspaceIds();
    if (workspaceIds instanceof WorkOsError) {
      dependencies.logger.warn("Could not list workspaces to poll.", { message: workspaceIds.message });
      return undefined;
    }
    await Promise.all(workspaceIds.map((workspaceId) => pollWorkspace(dependencies, workspaceId, now)));
    return undefined;
  };
};

/** "Poll now" in Settings: polls one source of one workspace whether or not it is due, and returns how it went. */
export const createPollSourceNow = (dependencies: PollTriggerSourcesDependencies): PollSourceNow => {
  return async (workspaceId, sourceId, now) => {
    const pollable = await listPollable(dependencies, workspaceId);
    if (pollable instanceof WorkOsError) return pollable;

    const match = pollable.find((candidate) => candidate.source.definition.id === sourceId);
    if (match === undefined) return new NotFoundError(`There is no ${sourceId} source with a connection in this workspace.`);
    await pollSource(dependencies, { workspaceId, ...match, now, isForced: true });

    const state = await readSourceState(dependencies.settingsStore, sourceStateKey(workspaceId, sourceId));
    return state instanceof WorkOsError ? state : toSourceStatus(sourceId, state);
  };
};

type Pollable = { readonly source: TriggerSourceImplementation; readonly connection: StoredConnection };

const listPollable = async (dependencies: PollTriggerSourcesDependencies, workspaceId: WorkspaceId): Promise<readonly Pollable[] | WorkOsError> => {
  const [sources, connections] = await Promise.all([
    dependencies.triggerSourceRegistry.listTriggerSources(workspaceId),
    dependencies.connectionStore.listConnections(workspaceId),
  ]);
  if (sources instanceof WorkOsError) return sources;
  if (connections instanceof WorkOsError) return connections;

  return sources.flatMap((source) => {
    const connection = connections.find((candidate) => candidate.kind === source.definition.connectionKind);
    return connection === undefined ? [] : [{ source, connection }];
  });
};

const pollWorkspace = async (dependencies: PollTriggerSourcesDependencies, workspaceId: WorkspaceId, now: string): Promise<undefined> => {
  const pollable = await listPollable(dependencies, workspaceId);
  if (pollable instanceof WorkOsError) return undefined;

  for (const { source, connection } of pollable) {
    const polled = await pollSource(dependencies, { workspaceId, source, connection, now, isForced: false });
    if (polled instanceof WorkOsError) {
      dependencies.logger.warn("A trigger source could not poll.", { source: source.definition.id, message: polled.message });
    }
  }
  return undefined;
};

type PollSourceInput = Pollable & {
  readonly workspaceId: WorkspaceId;
  readonly now: string;
  readonly isForced: boolean;
};

const pollSource = async (dependencies: PollTriggerSourcesDependencies, input: PollSourceInput): Promise<WorkOsError | undefined> => {
  const { workspaceId, source, connection, now } = input;
  const stateKey = sourceStateKey(workspaceId, source.definition.id);
  const state = await readSourceState(dependencies.settingsStore, stateKey);
  if (state instanceof WorkOsError) return state;
  const isDueNow = input.isForced || isDue(state, now, dependencies.intervalSeconds ?? source.definition.intervalSeconds);
  if (!isDueNow) return undefined;

  const [secret, projects] = await Promise.all([dependencies.secretVault.openSecret(connection.sealedSecret), dependencies.projectStore.listProjects(workspaceId)]);
  if (secret instanceof WorkOsError) return secret;
  if (projects instanceof WorkOsError) return projects;

  const output = await source.poll({ secret, projects, state, now });
  if (output instanceof WorkOsError) {
    const written = await dependencies.settingsStore.writeSetting(stateKey, JSON.stringify({ ...state, lastPolledAt: now, lastError: output.message }));
    return written ?? output;
  }

  const savedAgenda = await saveAgenda(dependencies, input, output);
  if (savedAgenda instanceof WorkOsError) return savedAgenda;
  const received = await dependencies.receiveSignals({ workspaceId, source: source.definition.id, drafts: output.signals, now });
  const lastError = received instanceof WorkOsError ? received.message : null;
  const lastSignalCount = received instanceof WorkOsError ? 0 : received.length;
  const written = await dependencies.settingsStore.writeSetting(stateKey, JSON.stringify({ ...output.state, lastPolledAt: now, lastError, lastSignalCount }));
  if (written instanceof WorkOsError) return written;
  return received instanceof WorkOsError ? received : undefined;
};

const saveAgenda = async (dependencies: PollTriggerSourcesDependencies, input: PollSourceInput, output: TriggerSourcePollOutput): Promise<WorkOsError | undefined> => {
  if (output.agenda === undefined) return undefined;

  const sourceId = input.source.definition.id;
  return dependencies.agendaStore.saveAgenda(input.workspaceId, sourceId, output.agenda.map((entry) => ({ ...entry, sourceId })));
};

const isDue = (state: JsonObject, now: string, intervalSeconds: number): boolean => {
  const lastPolledAt = state["lastPolledAt"];
  if (typeof lastPolledAt !== "string") return true;

  return Date.parse(now) - Date.parse(lastPolledAt) >= intervalSeconds * 1000;
};

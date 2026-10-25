import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { StoredConnection } from "../connections/Connection.ts";
import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { SecretVault } from "../connections/SecretVault.ts";
import type { ProjectStore } from "../projects/ProjectStore.ts";
import type { Logger } from "../system/Logger.ts";
import type { SettingsStore } from "../system/SettingsStore.ts";
import type { WorkspaceStore } from "../workspaces/WorkspaceStore.ts";
import type { ReceiveSignals } from "./receiveSignals.ts";
import { SOURCE_STATE_KEY_PREFIX } from "./triggers.constants.ts";
import type { TriggerSourceImplementation, TriggerSourceRegistry } from "./TriggerSourceRegistry.ts";

type PollTriggerSourcesDependencies = {
  readonly workspaceStore: Pick<WorkspaceStore, "listWorkspaceIds">;
  readonly triggerSourceRegistry: TriggerSourceRegistry;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
  readonly projectStore: Pick<ProjectStore, "listProjects">;
  readonly settingsStore: SettingsStore;
  readonly secretVault: Pick<SecretVault, "openSecret">;
  readonly receiveSignals: ReceiveSignals;
  readonly logger: Logger;
  /** Replaces each source's own interval when set. */
  readonly intervalSeconds: number | null;
};

export type PollTriggerSources = (now: string) => Promise<undefined>;

// Every source that is due polls once per workspace that has a connection of its kind. A failure is logged and the
// source tries again next time; it never stops the others.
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

const pollWorkspace = async (dependencies: PollTriggerSourcesDependencies, workspaceId: WorkspaceId, now: string): Promise<undefined> => {
  const [sources, connections] = await Promise.all([
    dependencies.triggerSourceRegistry.listTriggerSources(workspaceId),
    dependencies.connectionStore.listConnections(workspaceId),
  ]);
  if (sources instanceof WorkOsError) return undefined;
  if (connections instanceof WorkOsError) return undefined;

  for (const source of sources) {
    const connection = connections.find((candidate) => candidate.kind === source.definition.connectionKind);
    if (connection !== undefined) {
      const polled = await pollSource(dependencies, workspaceId, source, connection, now);
      if (polled instanceof WorkOsError) {
        dependencies.logger.warn("A trigger source could not poll.", { source: source.definition.id, message: polled.message });
      }
    }
  }
  return undefined;
};

const pollSource = async (
  dependencies: PollTriggerSourcesDependencies,
  workspaceId: WorkspaceId,
  source: TriggerSourceImplementation,
  connection: StoredConnection,
  now: string,
): Promise<WorkOsError | undefined> => {
  const stateKey = `${SOURCE_STATE_KEY_PREFIX}:${workspaceId}:${source.definition.id}`;
  const state = await readState(dependencies.settingsStore, stateKey);
  if (state instanceof WorkOsError) return state;
  if (!isDue(state, now, dependencies.intervalSeconds ?? source.definition.intervalSeconds)) return undefined;

  const [secret, projects] = await Promise.all([dependencies.secretVault.openSecret(connection.sealedSecret), dependencies.projectStore.listProjects(workspaceId)]);
  if (secret instanceof WorkOsError) return secret;
  if (projects instanceof WorkOsError) return projects;

  const output = await source.poll({ secret, projects, state, now });
  const nextState = output instanceof WorkOsError ? { ...state, lastPolledAt: now } : { ...output.state, lastPolledAt: now };
  const written = await dependencies.settingsStore.writeSetting(stateKey, JSON.stringify(nextState));
  if (written instanceof WorkOsError) return written;
  if (output instanceof WorkOsError) return output;

  const received = await dependencies.receiveSignals({ workspaceId, source: source.definition.id, drafts: output.signals, now });
  return received instanceof WorkOsError ? received : undefined;
};

const readState = async (settingsStore: SettingsStore, key: string): Promise<JsonObject | WorkOsError> => {
  const text = await settingsStore.readSetting(key);
  if (text instanceof WorkOsError) return text;
  if (text === null) return {};

  const parsed = tryCatch((): unknown => JSON.parse(text));
  return isJsonObject(parsed) ? parsed : {};
};

const isJsonObject = (value: unknown): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

const isDue = (state: JsonObject, now: string, intervalSeconds: number): boolean => {
  const lastPolledAt = state["lastPolledAt"];
  if (typeof lastPolledAt !== "string") return true;

  return Date.parse(now) - Date.parse(lastPolledAt) >= intervalSeconds * 1000;
};

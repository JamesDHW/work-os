import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SettingsStore } from "../system/SettingsStore.ts";
import { SOURCE_STATE_KEY_PREFIX } from "./triggers.constants.ts";

/** How a workspace's source last polled, for Settings → Connections. */
export type SourceStatus = {
  readonly sourceId: string;
  readonly lastPolledAt: string | null;
  /** Why the last poll failed; null when it worked or has not run. */
  readonly lastError: string | null;
  /** New signals the last successful poll found. */
  readonly lastSignalCount: number;
};

export const sourceStateKey = (workspaceId: WorkspaceId, sourceId: string): string => `${SOURCE_STATE_KEY_PREFIX}:${workspaceId}:${sourceId}`;

const isJsonObject = (value: unknown): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

/** The source's own state (ETags, cursors) and work-os's bookkeeping (`lastPolledAt`, `lastError`, `lastSignalCount`). */
export const readSourceState = async (settingsStore: SettingsStore, key: string): Promise<JsonObject | WorkOsError> => {
  const text = await settingsStore.readSetting(key);
  if (text instanceof WorkOsError) return text;
  if (text === null) return {};

  const parsed = tryCatch((): unknown => JSON.parse(text));
  return isJsonObject(parsed) ? parsed : {};
};

const stringOrNull = (value: JsonObject[string] | undefined): string | null => (typeof value === "string" ? value : null);

export const toSourceStatus = (sourceId: string, state: JsonObject): SourceStatus => ({
  sourceId,
  lastPolledAt: stringOrNull(state["lastPolledAt"]),
  lastError: stringOrNull(state["lastError"]),
  lastSignalCount: typeof state["lastSignalCount"] === "number" ? state["lastSignalCount"] : 0,
});

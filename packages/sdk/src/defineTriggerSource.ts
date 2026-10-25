import type { JsonObject } from "@work-os/domain/json/Json";

import type { CapabilityError } from "./CapabilityError.ts";
import type { HttpClient } from "./HostServices.ts";

/** A project as a trigger source sees it: its settings say which outside resource it maps to, such as `github.repository`. */
export type TriggerSourceProject = {
  readonly id: string;
  readonly name: string;
  readonly settings: Readonly<Record<string, string>>;
};

export type SignalDraft = {
  readonly kind: string;
  /** Unique within the source; a signal seen twice is stored once. */
  readonly externalId: string;
  readonly title: string;
  readonly url: string | null;
  readonly projectId: string | null;
  readonly payload: JsonObject;
  readonly occurredAt: string;
};

export type TriggerSourcePoll = {
  readonly http: HttpClient;
  readonly secret: string;
  readonly projects: readonly TriggerSourceProject[];
  /** What the previous poll returned as `state` (ETags, cursors); `{}` the first time. */
  readonly state: JsonObject;
  readonly now: string;
};

export type TriggerSourcePollResult = {
  readonly signals: readonly SignalDraft[];
  readonly state: JsonObject;
};

export type SignalKindDeclaration = {
  readonly kind: string;
  readonly description: string;
};

/** Polls an outside service for things that happened and reports them as signals (D61). */
export type TriggerSource = {
  readonly id: string;
  readonly connectionKind: string;
  readonly description: string;
  readonly signalKinds: readonly SignalKindDeclaration[];
  readonly intervalSeconds: number;
  readonly poll: (poll: TriggerSourcePoll) => Promise<TriggerSourcePollResult | CapabilityError>;
};

export const defineTriggerSource = (source: TriggerSource): TriggerSource => source;

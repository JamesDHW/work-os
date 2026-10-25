import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { AgendaEntry } from "@work-os/domain/agenda/AgendaEntry";
import type { JsonObject } from "@work-os/domain/json/Json";
import type { Project } from "@work-os/domain/projects/Project";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type TriggerSourceDefinition = {
  readonly id: string;
  readonly connectionKind: string;
  readonly description: string;
  readonly signalKinds: readonly { readonly kind: string; readonly description: string }[];
  readonly intervalSeconds: number;
};

export type SignalDraft = {
  readonly kind: string;
  readonly externalId: string;
  readonly title: string;
  readonly url: string | null;
  readonly projectId: string | null;
  readonly payload: JsonObject;
  readonly occurredAt: string;
};

export type TriggerSourcePollInput = {
  readonly secret: string;
  readonly projects: readonly Project[];
  readonly state: JsonObject;
  readonly now: string;
};

export type TriggerSourcePollOutput = {
  readonly signals: readonly SignalDraft[];
  readonly state: JsonObject;
  /** Without the source id, which work-os adds; omitted when the source keeps no agenda. */
  readonly agenda?: readonly Omit<AgendaEntry, "sourceId">[];
};

export type TriggerSourceImplementation = {
  readonly definition: TriggerSourceDefinition;
  readonly poll: (input: TriggerSourcePollInput) => Promise<TriggerSourcePollOutput | WorkOsError>;
};

/** Trigger sources from the bundled packages a workspace extends, like capabilities. */
export type TriggerSourceRegistry = {
  readonly listTriggerSources: (workspaceId: WorkspaceId) => Promise<readonly TriggerSourceImplementation[] | WorkOsError>;
};

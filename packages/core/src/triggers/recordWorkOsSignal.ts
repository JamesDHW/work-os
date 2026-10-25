import { toSignalId, type ProjectId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Signal } from "@work-os/domain/triggers/Signal";
import { WORKOS_SIGNAL_KINDS, WORKOS_SIGNAL_SOURCE } from "@work-os/domain/triggers/workOsSignals.constants";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { SignalStore } from "./SignalStore.ts";

export type RecordWorkOsSignalInput = {
  readonly workspaceId: WorkspaceId;
  readonly projectId: ProjectId | null;
  readonly kind: keyof typeof WORKOS_SIGNAL_KINDS;
  readonly title: string;
  readonly text: string;
  readonly url: string | null;
};

type RecordWorkOsSignalDependencies = {
  readonly signalStore: Pick<SignalStore, "saveSignal">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
};

export type RecordWorkOsSignal = (input: RecordWorkOsSignalInput) => Promise<Signal | WorkOsError>;

/** Something worth knowing that asks for nothing: a signal on Home, never an inbox item (D72). Triggers do not fire on these. */
export const createRecordWorkOsSignal = (dependencies: RecordWorkOsSignalDependencies): RecordWorkOsSignal => {
  return async (input) => {
    const id = dependencies.randomSource.createId();
    const now = dependencies.clock.now();
    const saved = await dependencies.signalStore.saveSignal({
      id: toSignalId(id),
      workspaceId: input.workspaceId,
      source: WORKOS_SIGNAL_SOURCE,
      kind: WORKOS_SIGNAL_KINDS[input.kind],
      externalId: id,
      title: input.title,
      url: input.url,
      projectId: input.projectId,
      payload: { text: input.text },
      occurredAt: now,
      seenAt: now,
    });
    if (saved instanceof WorkOsError) return saved;

    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId: input.workspaceId });
    return saved.signal;
  };
};

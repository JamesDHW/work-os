import { toInboxItemId } from "@work-os/domain/identifiers/Identifiers";
import type { RunTrigger } from "@work-os/domain/runs/RunTrigger";
import { renderPromptTemplate } from "@work-os/domain/triggers/renderPromptTemplate";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { Trigger } from "@work-os/domain/triggers/Trigger";
import type { TriggerFiring } from "@work-os/domain/triggers/TriggerFiring";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { OpenInboxItem } from "../inbox/openInboxItem.ts";
import type { StartRun } from "../runs/startRun.ts";
import type { RandomSource } from "../system/RandomSource.ts";
import type { TriggerStore } from "./TriggerStore.ts";

export type FireTriggerInput = {
  readonly trigger: Trigger;
  /** null for a schedule, or when a person fires the trigger by hand without a signal. */
  readonly signal: Signal | null;
  readonly firedAt: string;
};

type FireTriggerDependencies = {
  readonly startRun: StartRun;
  readonly openInboxItem: OpenInboxItem;
  readonly triggerStore: Pick<TriggerStore, "recordFiring" | "updateTrigger">;
  readonly eventBus: Pick<EventBus, "publish">;
  readonly randomSource: Pick<RandomSource, "createId">;
};

type FiringResult = Pick<TriggerFiring, "runId" | "inboxItemId" | "outcome" | "message">;

export type FireTrigger = (input: FireTriggerInput) => Promise<TriggerFiring | WorkOsError>;

// A trigger starts a run exactly as Play does, for the person who created it (D23), under its own autonomy (D55).
// Under `observe` it only tells: an FYI item, no run.
export const createFireTrigger = (dependencies: FireTriggerDependencies): FireTrigger => {
  return async (input) => {
    const { trigger, signal } = input;
    const prompt = renderPromptTemplate(trigger.promptTemplate, trigger.name, signal);
    const result = await act(dependencies, trigger, signal, prompt);

    const firing = await dependencies.triggerStore.recordFiring({
      id: dependencies.randomSource.createId(),
      triggerId: trigger.id,
      signalId: signal?.id ?? null,
      firedAt: input.firedAt,
      ...result,
    });
    if (firing instanceof WorkOsError) return firing;

    const updated = await dependencies.triggerStore.updateTrigger(trigger.workspaceId, trigger.id, { lastFiredAt: input.firedAt });
    if (updated instanceof WorkOsError) return updated;

    dependencies.eventBus.publish({ kind: "triggersUpdated", workspaceId: trigger.workspaceId });
    return firing;
  };
};

const act = async (dependencies: FireTriggerDependencies, trigger: Trigger, signal: Signal | null, prompt: string): Promise<FiringResult> => {
  if (trigger.autonomy === "observe") return observe(dependencies, trigger, signal, prompt);

  return startTriggeredRun(dependencies, trigger, signal, prompt);
};

const startTriggeredRun = async (dependencies: FireTriggerDependencies, trigger: Trigger, signal: Signal | null, prompt: string): Promise<FiringResult> => {
  const run = await dependencies.startRun({
    workspaceId: trigger.workspaceId,
    userId: trigger.createdBy,
    projectId: trigger.projectId,
    standardId: trigger.standardId,
    prompt,
    trigger: toRunTrigger(trigger, signal),
    autonomy: trigger.autonomy,
  });
  if (run instanceof WorkOsError) return { runId: null, inboxItemId: null, outcome: "failed", message: run.message };

  return { runId: run.id, inboxItemId: null, outcome: "started", message: null };
};

const observe = async (dependencies: FireTriggerDependencies, trigger: Trigger, signal: Signal | null, prompt: string): Promise<FiringResult> => {
  const seen = signal === null ? "It is time." : `It saw: ${signal.title}`;
  const inboxItem = await dependencies.openInboxItem({
    workspaceId: trigger.workspaceId,
    runId: null,
    origin: { kind: "triggerObserved", triggerId: trigger.id },
    title: `${trigger.name}: ${signal?.title ?? "scheduled"}`,
    isBlocking: false,
    payload: { kind: "fyi", text: `${seen}\n\nUnder observe, nothing ran. At draft or above it would start ${trigger.standardId} with:\n\n> ${prompt}`, url: signal?.url ?? null },
  });
  if (inboxItem instanceof WorkOsError) return { runId: null, inboxItemId: null, outcome: "failed", message: inboxItem.message };

  return { runId: null, inboxItemId: toInboxItemId(inboxItem.id), outcome: "observed", message: null };
};

const toRunTrigger = (trigger: Trigger, signal: Signal | null): RunTrigger => {
  switch (trigger.when.kind) {
    case "schedule":
      return { kind: "schedule", triggerId: trigger.id, name: trigger.name };
    case "event":
      return { kind: "event", triggerId: trigger.id, name: trigger.name, source: trigger.when.source, signalId: signal?.id ?? null };
    default:
      return trigger.when satisfies never;
  }
};

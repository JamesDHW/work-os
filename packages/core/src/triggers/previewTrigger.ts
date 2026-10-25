import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { describeCron } from "@work-os/domain/triggers/describeCron";
import { describeEventWhen } from "@work-os/domain/triggers/describeEventWhen";
import { matchesEventWhen } from "@work-os/domain/triggers/matchesSignal";
import { renderPromptTemplate } from "@work-os/domain/triggers/renderPromptTemplate";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { TriggerWhen } from "@work-os/domain/triggers/Trigger";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SystemClock } from "../system/SystemClock.ts";
import { computeNextFireTimes } from "./computeNextFireTimes.ts";
import type { SignalStore } from "./SignalStore.ts";

export type PreviewTriggerInput = {
  readonly workspaceId: WorkspaceId;
  readonly name: string;
  readonly when: TriggerWhen;
  readonly promptTemplate: string;
};

export type TriggerPreview = {
  /** "Every Monday at 09:00", or which source and kinds it listens to. */
  readonly description: string;
  readonly nextFireTimes: readonly string[];
  /** The prompt as the last matching signal (or none, for a schedule) would fill it. */
  readonly prompt: string;
  readonly problem: string | null;
  /** How many recent signals of the source the event filters were tried against. */
  readonly checkedSignalCount: number;
  readonly matchingSignals: readonly MatchingSignal[];
};

export type MatchingSignal = Pick<Signal, "id" | "kind" | "title" | "occurredAt">;

type PreviewTriggerDependencies = {
  readonly signalStore: Pick<SignalStore, "listSignals">;
  readonly clock: SystemClock;
};

export type PreviewTrigger = (input: PreviewTriggerInput) => Promise<TriggerPreview | WorkOsError>;

export const createPreviewTrigger = (dependencies: PreviewTriggerDependencies): PreviewTrigger => {
  return async (input) => {
    const { when } = input;
    switch (when.kind) {
      case "schedule": {
        const nextFireTimes = computeNextFireTimes(when.cron, dependencies.clock.now(), 3);
        const prompt = renderPromptTemplate(input.promptTemplate, input.name, null);
        const description = describeCron(when.cron);
        if (nextFireTimes instanceof WorkOsError) return { description, nextFireTimes: [], prompt, problem: nextFireTimes.message, checkedSignalCount: 0, matchingSignals: [] };
        return { description, nextFireTimes, prompt, problem: null, checkedSignalCount: 0, matchingSignals: [] };
      }
      case "event": {
        const signals = await dependencies.signalStore.listSignals(input.workspaceId, { source: when.source, limit: 50 });
        if (signals instanceof WorkOsError) return signals;
        const matching = signals.filter((signal) => matchesEventWhen(when, signal));
        const prompt = renderPromptTemplate(input.promptTemplate, input.name, matching[0] ?? null);
        const matchingSignals = matching.map(({ id, kind, title, occurredAt }) => ({ id, kind, title, occurredAt }));
        return { description: describeEventWhen(when), nextFireTimes: [], prompt, problem: null, checkedSignalCount: signals.length, matchingSignals };
      }
      default:
        return when satisfies never;
    }
  };
};

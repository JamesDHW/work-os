import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { describeCron } from "@work-os/domain/triggers/describeCron";
import { renderPromptTemplate } from "@work-os/domain/triggers/renderPromptTemplate";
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
};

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
        if (nextFireTimes instanceof WorkOsError) return { description: describeCron(when.cron), nextFireTimes: [], prompt, problem: nextFireTimes.message };
        return { description: describeCron(when.cron), nextFireTimes, prompt, problem: null };
      }
      case "event": {
        const signals = await dependencies.signalStore.listSignals(input.workspaceId, { source: when.source, limit: 50 });
        if (signals instanceof WorkOsError) return signals;
        const lastSignal = signals.find((signal) => when.signalKinds.length === 0 || when.signalKinds.includes(signal.kind)) ?? null;
        const kinds = when.signalKinds.length === 0 ? "anything" : when.signalKinds.join(", ");
        return { description: `On ${kinds} from ${when.source}`, nextFireTimes: [], prompt: renderPromptTemplate(input.promptTemplate, input.name, lastSignal), problem: null };
      }
      default:
        return when satisfies never;
    }
  };
};

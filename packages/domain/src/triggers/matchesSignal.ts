import type { Signal } from "./Signal.ts";
import type { Trigger, TriggerWhen } from "./Trigger.ts";

type EventWhen = Extract<TriggerWhen, { readonly kind: "event" }>;

/** An enabled event trigger matches a signal of its source and kinds, about its project or about no project. */
export const matchesSignal = (trigger: Trigger, signal: Signal): boolean => {
  const { when } = trigger;
  if (when.kind !== "event") return false;

  const isListening = trigger.isEnabled && when.source === signal.source;
  return isListening && isWantedKind(when, signal) && isAboutProject(trigger, signal);
};

const isWantedKind = (when: EventWhen, signal: Signal): boolean => when.signalKinds.length === 0 || when.signalKinds.includes(signal.kind);

const isAboutProject = (trigger: Trigger, signal: Signal): boolean => signal.projectId === null || signal.projectId === trigger.projectId;

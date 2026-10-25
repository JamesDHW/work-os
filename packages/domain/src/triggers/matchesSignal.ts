import { matchesFilters } from "./matchesFilters.ts";
import type { Signal } from "./Signal.ts";
import type { EventTriggerWhen, Trigger } from "./Trigger.ts";

/** The signal is of the source and kinds the event trigger listens to, and passes its filters. Projects are not considered. */
export const matchesEventWhen = (when: EventTriggerWhen, signal: Signal): boolean => {
  const isWantedKind = when.signalKinds.length === 0 || when.signalKinds.includes(signal.kind);
  return when.source === signal.source && isWantedKind && matchesFilters(when.filters, signal);
};

/** An enabled event trigger matches a signal of its source, kinds and filters, about its project or about no project. */
export const matchesSignal = (trigger: Trigger, signal: Signal): boolean => {
  const { when } = trigger;
  if (when.kind !== "event") return false;

  return trigger.isEnabled && matchesEventWhen(when, signal) && isAboutProject(trigger, signal);
};

const isAboutProject = (trigger: Trigger, signal: Signal): boolean => signal.projectId === null || signal.projectId === trigger.projectId;

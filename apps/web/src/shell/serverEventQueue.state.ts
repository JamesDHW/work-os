import type { ServerEvent } from "./ServerEvent.ts";

export type ServerEventQueue = {
  readonly add: (event: ServerEvent) => void;
  readonly cancel: () => void;
};

export type ServerEventQueueOptions = {
  readonly delayMilliseconds: number;
  readonly onFlush: (events: readonly ServerEvent[]) => void;
};

// Events arriving within one window are delivered together, once, at the end of it; repeats collapse to one.
export const createServerEventQueue = (options: ServerEventQueueOptions): ServerEventQueue => {
  const pendingEvents = new Map<string, ServerEvent>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const flush = (): void => {
    timers.clear();
    const events = [...pendingEvents.values()];
    pendingEvents.clear();
    options.onFlush(events);
  };

  return {
    add: (event) => {
      pendingEvents.set(`${event.kind}:${event.runId ?? ""}`, event);
      if (timers.size > 0) return;

      timers.add(setTimeout(flush, options.delayMilliseconds));
    },
    cancel: () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
      timers.clear();
      pendingEvents.clear();
    },
  };
};

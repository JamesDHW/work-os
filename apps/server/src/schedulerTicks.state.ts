export type TickGuard = {
  /** false when a tick is already running; the caller skips this one. */
  readonly begin: () => boolean;
  readonly end: () => undefined;
};

export const createTickGuard = (): TickGuard => {
  const running = new Set<"tick">();
  return {
    begin: () => {
      if (running.has("tick")) return false;

      running.add("tick");
      return true;
    },
    end: () => {
      running.delete("tick");
      return undefined;
    },
  };
};

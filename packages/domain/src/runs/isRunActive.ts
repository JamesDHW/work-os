import type { RunState } from "./RunState.ts";

/** Preparing, running, waiting, checking or reviewing: something can still happen in the run. */
export const isRunActive = (state: RunState): boolean => {
  switch (state.status) {
    case "preparing":
    case "running":
    case "waiting":
    case "checking":
    case "reviewing":
      return true;
    case "completed":
    case "failed":
    case "stopped":
      return false;
    default:
      return state satisfies never;
  }
};

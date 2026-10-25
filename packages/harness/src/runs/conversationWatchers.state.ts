import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import type { Conversation } from "@earendil-works/pi-durable";

import { ACTIVITY_REPORT_INTERVAL_MILLISECONDS } from "../harness.constants.ts";

export type ConversationWatchers = {
  /** Calls `report` at most once per interval while the conversation changes. One watch per key. */
  readonly watch: (key: string, conversation: Conversation, report: () => void) => Promise<undefined>;
  readonly stopAll: () => undefined;
};

export const createConversationWatchers = (): ConversationWatchers => {
  const unsubscribers = new Map<string, () => void>();
  const pendingReports = new Set<string>();

  const scheduleReport = (key: string, report: () => void): void => {
    if (pendingReports.has(key)) return;

    pendingReports.add(key);
    setTimeout(() => {
      pendingReports.delete(key);
      report();
    }, ACTIVITY_REPORT_INTERVAL_MILLISECONDS);
  };

  const watch = async (key: string, conversation: Conversation, report: () => void): Promise<undefined> => {
    if (unsubscribers.has(key)) return undefined;

    const view = await conversation.viewState(BACKGROUND_CONTEXT);
    const unsubscribe = view.subscribe(() => scheduleReport(key, report));
    unsubscribers.set(key, unsubscribe);
    return undefined;
  };

  const stopAll = (): undefined => {
    for (const unsubscribe of unsubscribers.values()) {
      unsubscribe();
    }
    unsubscribers.clear();
    return undefined;
  };

  return { watch, stopAll };
};

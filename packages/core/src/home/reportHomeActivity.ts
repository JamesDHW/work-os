import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";

import type { EventBus } from "../events/EventBus.ts";

export type ReportHomeActivity = (workspaceId: WorkspaceId) => Promise<undefined>;

export const createReportHomeActivity = (eventBus: Pick<EventBus, "publish">): ReportHomeActivity => {
  return async (workspaceId) => {
    eventBus.publish({ kind: "homeUpdated", workspaceId });
    return undefined;
  };
};

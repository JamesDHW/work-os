import { createCallHomeCapability } from "@work-os/core/home/callHomeCapability";
import { createExecuteHomeCapability } from "@work-os/core/home/executeHomeCapability";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import { createReportHomeActivity } from "@work-os/core/home/reportHomeActivity";
import { createSeekHomeApproval } from "@work-os/core/home/seekHomeApproval";

import type { SharedOperations } from "./composeSharedOperations.ts";
import type { ServerContext } from "./ServerContext.ts";

export const composeHomeToolHandlers = (context: ServerContext, shared: SharedOperations): HomeToolHandlers => {
  const { stores, clock, randomSource, eventBus, inboxWaiters } = context;
  return {
    callHomeCapability: createCallHomeCapability({
      ...stores,
      capabilityRegistry: context.capabilityRegistry,
      seekHomeApproval: createSeekHomeApproval({ ...stores, inboxWaiters, openInboxItem: shared.openInboxItem, recordObservation: shared.recordObservation, randomSource, clock }),
      executeHomeCapability: createExecuteHomeCapability({ ...stores, clock }),
    }),
    reportHomeActivity: createReportHomeActivity(eventBus),
  };
};

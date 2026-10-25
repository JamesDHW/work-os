import { createFindConnectionSecret, type FindConnectionSecret } from "@work-os/core/connections/findConnectionSecret";
import { createOpenInboxItem, type OpenInboxItem } from "@work-os/core/inbox/openInboxItem";
import { createCloseRunItems, type CloseRunItems } from "@work-os/core/inbox/closeRunItems";
import { createNotifyBlockingItem } from "@work-os/core/notifications/notifyBlockingItem";
import { createRecordObservation, type RecordObservation } from "@work-os/core/observations/recordObservation";
import { createAwaitRunDecision, type AwaitRunDecision } from "@work-os/core/runs/awaitRunDecision";
import { createSweepRunnerEnvironments, type SweepRunnerEnvironments } from "@work-os/core/runners/sweepRunnerEnvironments";
import { createStopRunEnvironment, type StopRunEnvironment } from "@work-os/core/runs/stopRunEnvironment";
import { createTransitionRun, type TransitionRun } from "@work-os/core/runs/transitionRun";
import { createRecordWorkOsSignal, type RecordWorkOsSignal } from "@work-os/core/triggers/recordWorkOsSignal";

import type { ServerContext } from "./ServerContext.ts";

export type SharedOperations = {
  readonly recordObservation: RecordObservation;
  readonly openInboxItem: OpenInboxItem;
  readonly closeRunItems: CloseRunItems;
  readonly recordWorkOsSignal: RecordWorkOsSignal;
  readonly transitionRun: TransitionRun;
  readonly awaitRunDecision: AwaitRunDecision;
  readonly stopRunEnvironment: StopRunEnvironment;
  readonly sweepRunnerEnvironments: SweepRunnerEnvironments;
  readonly findConnectionSecret: FindConnectionSecret;
};

export const composeSharedOperations = (context: ServerContext): SharedOperations => {
  const { stores, clock, randomSource, logger, eventBus, inboxWaiters } = context;
  const notifyBlockingItem = createNotifyBlockingItem({ ...stores, pushSender: context.pushSender, logger });
  const openInboxItem = createOpenInboxItem({ inboxStore: stores.inboxStore, eventBus, notifyBlockingItem, randomSource, clock });
  const closeRunItems = createCloseRunItems({ inboxStore: stores.inboxStore, inboxWaiters, eventBus, clock });
  const transitionRun = createTransitionRun({ runStore: stores.runStore, eventBus, clock, closeRunItems });

  return {
    recordObservation: createRecordObservation({ observationStore: stores.observationStore, runStore: stores.runStore, randomSource, clock, logger }),
    openInboxItem,
    closeRunItems,
    recordWorkOsSignal: createRecordWorkOsSignal({ signalStore: stores.signalStore, eventBus, randomSource, clock }),
    transitionRun,
    awaitRunDecision: createAwaitRunDecision({ ...stores, inboxWaiters, openInboxItem, transitionRun }),
    stopRunEnvironment: createStopRunEnvironment({ runnerGateway: context.runnerHub, logger }),
    sweepRunnerEnvironments: createSweepRunnerEnvironments({ runStore: stores.runStore, runnerGateway: context.runnerHub, logger }),
    findConnectionSecret: createFindConnectionSecret({ connectionStore: stores.connectionStore, secretVault: context.secretVault }),
  };
};

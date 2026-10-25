import { createListAgenda, type ListAgenda } from "@work-os/core/agenda/listAgenda";
import { createListUnroutedOrigins, type ListUnroutedOrigins } from "@work-os/core/routing/listUnroutedOrigins";
import type { StartRun } from "@work-os/core/runs/startRun";
import { createCreateTrigger, type CreateTrigger } from "@work-os/core/triggers/createTrigger";
import { createDeleteTrigger, type DeleteTrigger } from "@work-os/core/triggers/deleteTrigger";
import { createEvaluateSchedules, type EvaluateSchedules } from "@work-os/core/triggers/evaluateSchedules";
import { createFireTrigger } from "@work-os/core/triggers/fireTrigger";
import { createFireTriggerNow, type FireTriggerNow } from "@work-os/core/triggers/fireTriggerNow";
import { createListTriggerViews, type ListTriggerViews } from "@work-os/core/triggers/listTriggerViews";
import { createListSourceStatuses, type ListSourceStatuses } from "@work-os/core/triggers/listSourceStatuses";
import { createPollSourceNow, createPollTriggerSources, type PollSourceNow, type PollTriggerSources } from "@work-os/core/triggers/pollTriggerSources";
import { createPreviewTrigger, type PreviewTrigger } from "@work-os/core/triggers/previewTrigger";
import { createReceiveSignals, type ReceiveSignals } from "@work-os/core/triggers/receiveSignals";
import { createUpdateTrigger, type UpdateTrigger } from "@work-os/core/triggers/updateTrigger";
import { createValidateTrigger } from "@work-os/core/triggers/validateTrigger";
import type { ServerConfig } from "@work-os/config/ServerConfig";

import type { SharedOperations } from "./composeSharedOperations.ts";
import type { ServerContext } from "./ServerContext.ts";

export type TriggerOperations = {
  readonly listTriggerViews: ListTriggerViews;
  readonly createTrigger: CreateTrigger;
  readonly updateTrigger: UpdateTrigger;
  readonly deleteTrigger: DeleteTrigger;
  readonly fireTriggerNow: FireTriggerNow;
  readonly previewTrigger: PreviewTrigger;
  readonly evaluateSchedules: EvaluateSchedules;
  readonly pollTriggerSources: PollTriggerSources;
  readonly listUnroutedOrigins: ListUnroutedOrigins;
  readonly pollSourceNow: PollSourceNow;
  readonly listSourceStatuses: ListSourceStatuses;
  readonly listAgenda: ListAgenda;
};

export const composeTriggerOperations = (config: ServerConfig, context: ServerContext, shared: SharedOperations, startRun: StartRun): TriggerOperations => {
  const { stores, clock, randomSource, logger, eventBus } = context;
  const triggerSourceRegistry = context.triggerSourceRegistry;
  const validateTrigger = createValidateTrigger({ ...stores, workspacePackages: context.workspacePackages, triggerSourceRegistry });
  const fireTrigger = createFireTrigger({ ...stores, startRun, recordWorkOsSignal: shared.recordWorkOsSignal, eventBus, randomSource });
  const pollDependencies = (receiveSignals: ReceiveSignals) => ({
    ...stores,
    agendaStore: context.agendaStore,
    triggerSourceRegistry,
    secretVault: context.secretVault,
    receiveSignals,
    logger,
    intervalSeconds: config.triggerPollSeconds,
  });
  const receiveSignals = createReceiveSignals({ ...stores, routingRuleStore: context.routingRuleStore, fireTrigger, eventBus, randomSource, logger });

  return {
    listTriggerViews: createListTriggerViews({ ...stores }),
    createTrigger: createCreateTrigger({ ...stores, validateTrigger, eventBus, randomSource, clock }),
    updateTrigger: createUpdateTrigger({ ...stores, validateTrigger, eventBus }),
    deleteTrigger: createDeleteTrigger({ ...stores, eventBus }),
    fireTriggerNow: createFireTriggerNow({ ...stores, fireTrigger, clock }),
    previewTrigger: createPreviewTrigger({ ...stores, clock }),
    listUnroutedOrigins: createListUnroutedOrigins({ ...stores, routingRuleStore: context.routingRuleStore }),
    evaluateSchedules: createEvaluateSchedules({ ...stores, fireTrigger, logger }),
    pollTriggerSources: createPollTriggerSources(pollDependencies(receiveSignals)),
    pollSourceNow: createPollSourceNow(pollDependencies(receiveSignals)),
    listSourceStatuses: createListSourceStatuses({ ...stores, triggerSourceRegistry }),
    listAgenda: createListAgenda({ agendaStore: context.agendaStore, triggerSourceRegistry }),
  };
};

import type { CreateTrigger } from "@work-os/core/triggers/createTrigger";
import type { DeleteTrigger } from "@work-os/core/triggers/deleteTrigger";
import type { FireTriggerNow } from "@work-os/core/triggers/fireTriggerNow";
import type { ListTriggerViews } from "@work-os/core/triggers/listTriggerViews";
import type { ListAgenda } from "@work-os/core/agenda/listAgenda";
import type { ListSourceStatuses } from "@work-os/core/triggers/listSourceStatuses";
import type { PollSourceNow } from "@work-os/core/triggers/pollTriggerSources";
import type { ListUnroutedOrigins } from "@work-os/core/routing/listUnroutedOrigins";
import type { PreviewTrigger } from "@work-os/core/triggers/previewTrigger";
import type { SignalStore } from "@work-os/core/triggers/SignalStore";
import type { TriggerSourceRegistry } from "@work-os/core/triggers/TriggerSourceRegistry";
import type { TriggerStore } from "@work-os/core/triggers/TriggerStore";
import type { UpdateTrigger } from "@work-os/core/triggers/updateTrigger";

export type TriggerServices = {
  readonly listTriggerViews: ListTriggerViews;
  readonly createTrigger: CreateTrigger;
  readonly updateTrigger: UpdateTrigger;
  readonly deleteTrigger: DeleteTrigger;
  readonly fireTriggerNow: FireTriggerNow;
  readonly previewTrigger: PreviewTrigger;
  readonly listUnroutedOrigins: ListUnroutedOrigins;
  readonly pollSourceNow: PollSourceNow;
  readonly listSourceStatuses: ListSourceStatuses;
  readonly listAgenda: ListAgenda;
  readonly triggerStore: Pick<TriggerStore, "findTrigger" | "listFirings">;
  readonly signalStore: Pick<SignalStore, "listSignals">;
  readonly triggerSourceRegistry: TriggerSourceRegistry;
};

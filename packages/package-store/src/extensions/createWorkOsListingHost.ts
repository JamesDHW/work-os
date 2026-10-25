import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import { toStandardId } from "@work-os/domain/identifiers/Identifiers";
import { inboxItemKind } from "@work-os/domain/inbox/inboxItemKind";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { UsageTotals } from "@work-os/domain/models/ModelCall";
import type { Run } from "@work-os/domain/runs/Run";
import type { Signal } from "@work-os/domain/triggers/Signal";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsHost } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkOsOperationsSource } from "./createWorkOsHost.ts";
import { DAY_MILLISECONDS } from "./extensions.constants.ts";

type ListingHost = Pick<WorkOsHost, "listRuns" | "listInbox" | "listProjects" | "listStandards" | "readUsage" | "listSignals" | "listObservations">;

const toCapabilityError = (error: WorkOsError): CapabilityError => new CapabilityError(error.message, { cause: error });

const notReady = (): CapabilityError => new CapabilityError("work-os is still starting; try again in a moment.");

/** The Home agent's read-only views of the workspace. */
export const createWorkOsListingHost = (source: WorkOsOperationsSource, actor: CapabilityActor): ListingHost => ({
  listRuns: async (limit) => {
    const operations = source();
    if (operations === null) return notReady();

    const runs = await operations.runStore.listRuns(actor.workspaceId, {});
    return runs instanceof WorkOsError ? toCapabilityError(runs) : runs.slice(0, limit).map(toRunListing);
  },
  listInbox: async () => {
    const operations = source();
    if (operations === null) return notReady();

    const inboxItems = await operations.inboxStore.listInboxItems(actor.workspaceId);
    if (inboxItems instanceof WorkOsError) return toCapabilityError(inboxItems);
    return inboxItems.filter((inboxItem) => inboxItem.state.status === "open").map(toInboxListing);
  },
  listProjects: async () => {
    const operations = source();
    if (operations === null) return notReady();

    const projects = await operations.projectStore.listProjects(actor.workspaceId);
    if (projects instanceof WorkOsError) return toCapabilityError(projects);
    return projects.map((project) => ({ id: project.id, name: project.name }));
  },
  listStandards: async () => {
    const operations = source();
    if (operations === null) return notReady();

    const standards = await operations.workspacePackages.listStandards(actor.workspaceId);
    if (standards instanceof WorkOsError) return toCapabilityError(standards);
    return standards.map((standard) => ({ id: standard.id, describes: standard.describes, autonomy: standard.autonomy }));
  },
  readUsage: async (days) => {
    const operations = source();
    if (operations === null) return notReady();

    const since = new Date(Date.now() - days * DAY_MILLISECONDS).toISOString();
    const [byProvider, byStandard] = await Promise.all([operations.usageStore.totalsByProvider(actor.workspaceId, since), operations.usageStore.totalsByStandard(actor.workspaceId)]);
    if (byProvider instanceof WorkOsError) return toCapabilityError(byProvider);
    if (byStandard instanceof WorkOsError) return toCapabilityError(byStandard);
    return {
      days,
      byProvider: byProvider.map((entry) => ({ ...toUsageListing(entry), provider: entry.provider })),
      byStandard: byStandard.map((entry) => ({ ...toUsageListing(entry), standardId: entry.standardId, runCount: entry.runCount })),
    };
  },
  listSignals: async (filter) => {
    const operations = source();
    if (operations === null) return notReady();

    const signals = await operations.signalStore.listSignals(actor.workspaceId, filter);
    return signals instanceof WorkOsError ? toCapabilityError(signals) : signals.map(toSignalListing);
  },
  listObservations: async (filter) => {
    const operations = source();
    if (operations === null) return notReady();

    const standardId = filter.standardId === undefined ? undefined : toStandardId(filter.standardId);
    const observations = await operations.observationStore.listObservations(actor.workspaceId, { standardId, limit: filter.limit });
    return observations instanceof WorkOsError ? toCapabilityError(observations) : observations.map((observation) => ({ ...observation }));
  },
});

const toUsageListing = (entry: UsageTotals) => ({
  calls: entry.calls,
  inputTokens: entry.inputTokens,
  outputTokens: entry.outputTokens,
  cost: entry.cost,
});

const toSignalListing = (signal: Signal) => ({
  id: signal.id,
  source: signal.source,
  kind: signal.kind,
  title: signal.title,
  url: signal.url,
  projectId: signal.projectId,
  payload: signal.payload,
  occurredAt: signal.occurredAt,
});

const toRunListing = (run: Run) => ({
  id: run.id,
  standardId: run.standardId,
  projectId: run.projectId,
  status: run.state.status,
  summary: run.summary,
  createdAt: run.createdAt,
});

const toInboxListing = (inboxItem: InboxItem) => ({
  id: inboxItem.id,
  kind: inboxItemKind(inboxItem.payload),
  detail: inboxItem.payload.kind,
  title: inboxItem.title,
  isBlocking: inboxItem.isBlocking,
  runId: inboxItem.runId,
  createdAt: inboxItem.createdAt,
});

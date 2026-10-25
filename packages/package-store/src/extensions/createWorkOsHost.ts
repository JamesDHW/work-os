import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import { toStandardId } from "@work-os/domain/identifiers/Identifiers";
import { AUTONOMY_LEVELS } from "@work-os/domain/standards/Autonomy.constants";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { UsageTotals } from "@work-os/domain/models/ModelCall";
import type { Run } from "@work-os/domain/runs/Run";
import type { Signal } from "@work-os/domain/triggers/Signal";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsCaller, WorkOsHost } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { createWorkOsTriggerHost } from "./createWorkOsTriggerHost.ts";
import { resolveProject } from "./resolveProject.ts";
import { DAY_MILLISECONDS } from "./extensions.constants.ts";

export type WorkOsOperationsSource = () => WorkOsOperations | null;

const toCapabilityError = (error: WorkOsError): CapabilityError => new CapabilityError(error.message, { cause: error });

const notReady = (): CapabilityError => new CapabilityError("work-os is still starting; try again in a moment.");

const callerOf = (actor: CapabilityActor): WorkOsCaller => {
  if (actor.runId !== null) return { kind: "run", id: actor.runId };
  if (actor.trigger.kind === "homeAgent") return { kind: "home", id: actor.trigger.conversationId };
  return { kind: "unknown" };
};

export const createWorkOsHost = (source: WorkOsOperationsSource, actor: CapabilityActor): WorkOsHost => ({
  caller: callerOf(actor),
  startRun: async (request) => {
    const operations = source();
    if (operations === null) return notReady();
    if (actor.userId === null) return new CapabilityError("Only a person can start runs through work-os capabilities.");

    const project = await resolveProject(operations, actor.workspaceId, request.project);
    if (project instanceof CapabilityError) return project;

    const run = await operations.startRun({
      workspaceId: actor.workspaceId,
      userId: actor.userId,
      projectId: project.id,
      standardId: toStandardId(request.standardId),
      prompt: request.prompt,
      trigger: actor.trigger,
    });
    return run instanceof WorkOsError ? toCapabilityError(run) : run.id;
  },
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
  ...triggerHostFor(source, actor),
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
  readStandardRecord: async (standardId) => {
    const operations = source();
    if (operations === null) return notReady();

    const [standard, insight] = await Promise.all([
      operations.readStandard(actor.workspaceId, toStandardId(standardId)),
      operations.readStandardInsight(actor.workspaceId, toStandardId(standardId)),
    ]);
    if (standard instanceof WorkOsError) return toCapabilityError(standard);
    if (insight instanceof WorkOsError) return toCapabilityError(insight);
    const { recent } = insight;
    return {
      standardId,
      autonomy: standard.autonomy,
      recentRuns: recent.runCount,
      reviewed: recent.reviewedCount,
      accepted: recent.acceptedCount,
      corrections: recent.correctionCount,
      correctionsByKind: recent.byKind,
    };
  },
  setStandardAutonomy: async (standardId, autonomy) => {
    const operations = source();
    if (operations === null) return notReady();
    if (actor.userId === null) return new CapabilityError("Only a person can change a standard's autonomy.");
    const level = AUTONOMY_LEVELS.find((candidate) => candidate === autonomy);
    if (level === undefined) return new CapabilityError(`Autonomy must be one of ${AUTONOMY_LEVELS.join(", ")}.`);

    const standard = await operations.readStandard(actor.workspaceId, toStandardId(standardId));
    if (standard instanceof WorkOsError) return toCapabilityError(standard);
    const saved = await operations.saveStandard({ workspaceId: actor.workspaceId, userId: actor.userId, standard: { ...standard, autonomy: level } });
    return saved instanceof WorkOsError ? toCapabilityError(saved) : `${standardId} is now ${level}.`;
  },
  leaveNote: async (note) => {
    const operations = source();
    if (operations === null) return notReady();

    const inboxItem = await operations.openInboxItem({
      workspaceId: actor.workspaceId,
      runId: actor.runId,
      origin: { kind: "agentNote" },
      title: note.title,
      isBlocking: false,
      payload: { kind: "fyi", text: note.text, url: note.url },
    });
    return inboxItem instanceof WorkOsError ? toCapabilityError(inboxItem) : inboxItem.id;
  },
  listAgenda: async (range) => {
    const operations = source();
    if (operations === null) return notReady();

    const entries = await operations.triggers.listAgenda(actor.workspaceId, range);
    if (entries instanceof WorkOsError) return toCapabilityError(entries);
    return entries.map(({ title, startsAt, endsAt, isAllDay, origin, location }) => ({ title, startsAt, endsAt, isAllDay, origin, location }));
  },
  listUnroutedOrigins: async () => {
    const operations = source();
    if (operations === null) return notReady();

    const origins = await operations.triggers.listUnroutedOrigins(actor.workspaceId);
    return origins instanceof WorkOsError ? toCapabilityError(origins) : origins;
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

// The trigger methods need the operations at call time, like the rest; until they exist every call says so.
const triggerHostFor = (source: WorkOsOperationsSource, actor: CapabilityActor): ReturnType<typeof createWorkOsTriggerHost> => ({
  listTriggers: async () => withOperations(source, (operations) => createWorkOsTriggerHost(operations, actor).listTriggers()),
  createTrigger: async (request) => withOperations(source, (operations) => createWorkOsTriggerHost(operations, actor).createTrigger(request)),
  updateTrigger: async (triggerId, change) => withOperations(source, (operations) => createWorkOsTriggerHost(operations, actor).updateTrigger(triggerId, change)),
  deleteTrigger: async (triggerId) => withOperations(source, (operations) => createWorkOsTriggerHost(operations, actor).deleteTrigger(triggerId)),
});

const withOperations = async <Result>(source: WorkOsOperationsSource, apply: (operations: WorkOsOperations) => Promise<Result | CapabilityError>): Promise<Result | CapabilityError> => {
  const operations = source();
  if (operations === null) return notReady();

  return apply(operations);
};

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
  kind: inboxItem.payload.kind,
  title: inboxItem.title,
  isBlocking: inboxItem.isBlocking,
  runId: inboxItem.runId,
  createdAt: inboxItem.createdAt,
});

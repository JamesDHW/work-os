import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import { toStandardId, type ProjectId } from "@work-os/domain/identifiers/Identifiers";
import { AUTONOMY_LEVELS } from "@work-os/domain/standards/Autonomy.constants";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsCaller, WorkOsHost } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { bindStandardFor } from "./bindStandardFor.ts";
import { createWorkOsListingHost } from "./createWorkOsListingHost.ts";
import { createWorkOsTriggerHost } from "./createWorkOsTriggerHost.ts";
import { resolveProject } from "./resolveProject.ts";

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
  ...createWorkOsListingHost(source, actor),
  ...triggerHostFor(source, actor),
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

    const projectId = await projectOfRun(operations, actor);
    const signal = await operations.recordWorkOsSignal({ workspaceId: actor.workspaceId, projectId, kind: "note", title: note.title, text: note.text, url: note.url });
    return signal instanceof WorkOsError ? toCapabilityError(signal) : signal.id;
  },
  bindStandard: async (request) => {
    const operations = source();
    if (operations === null) return notReady();
    return bindStandardFor(operations, actor, request);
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

const projectOfRun = async (operations: WorkOsOperations, actor: CapabilityActor): Promise<ProjectId | null> => {
  if (actor.runId === null) return null;

  const run = await operations.runStore.findRun(actor.runId);
  return run instanceof WorkOsError ? null : run.projectId;
};

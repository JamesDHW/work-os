import type { CapabilityActor } from "@work-os/core/capabilities/CapabilityActor";
import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";
import { toStandardId } from "@work-os/domain/identifiers/Identifiers";
import type { InboxItem } from "@work-os/domain/inbox/InboxItem";
import type { Run } from "@work-os/domain/runs/Run";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { WorkOsCaller, WorkOsHost } from "@work-os/sdk/WorkOsHost";
import { WorkOsError } from "@work-os/shared/WorkOsError";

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

    const projects = await operations.projectStore.listProjects(actor.workspaceId);
    if (projects instanceof WorkOsError) return toCapabilityError(projects);
    const project = projects.find((candidate) => candidate.id === request.project || candidate.name === request.project);
    if (project === undefined) return new CapabilityError(`There is no project "${request.project}". Use workos.project.list to see them.`);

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

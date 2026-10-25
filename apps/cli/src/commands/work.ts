import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CliContext } from "../CliContext.ts";
import { RUN_LIST_LIMIT } from "../cli.constants.ts";
import { openServerSession, type ServerSession } from "../server/openServerSession.ts";
import { formatInboxItem, formatRun, formatTrigger } from "../work/formatWork.ts";
import { parseInboxAnswer } from "../work/parseInboxAnswer.ts";
import { toResult } from "../work/toResult.ts";
import { writeLine } from "../writeLine.ts";

const writeLines = (lines: readonly string[], emptyText: string): undefined => {
  if (lines.length === 0) {
    writeLine(emptyText);
    return undefined;
  }
  for (const line of lines) {
    writeLine(line);
  }
  return undefined;
};

const usage = (command: string, shape: string): InvalidRequestError => new InvalidRequestError(`Usage: work-os ${command} ${shape}`);

const withSession = async (context: CliContext, action: (session: ServerSession, words: readonly string[]) => Promise<WorkOsError | undefined>): Promise<WorkOsError | undefined> => {
  const session = await openServerSession(context);
  if (session instanceof WorkOsError) return session;
  return action(session, context.commandLine.positionals.slice(1));
};

const workspacePath = (session: ServerSession) => ({ path: { workspaceId: session.workspaceId } });

const listRuns = async (session: ServerSession): Promise<WorkOsError | undefined> => {
  const runs = toResult(await session.client.GET("/api/w/{workspaceId}/runs", { params: workspacePath(session) }));
  if (runs instanceof WorkOsError) return runs;
  return writeLines(runs.slice(0, RUN_LIST_LIMIT).map(formatRun), "No runs yet.");
};

const findProjectId = async (session: ServerSession, nameOrId: string): Promise<string | WorkOsError> => {
  const projects = toResult(await session.client.GET("/api/w/{workspaceId}/projects", { params: workspacePath(session) }));
  if (projects instanceof WorkOsError) return projects;
  const project = projects.find((candidate) => candidate.id === nameOrId || candidate.name.toLowerCase() === nameOrId.toLowerCase());
  if (project === undefined) return new InvalidRequestError(`No project is called ${nameOrId}. Projects: ${projects.map((candidate) => candidate.name).join(", ")}.`);
  return project.id;
};

const startRun = async (session: ServerSession, words: readonly string[]): Promise<WorkOsError | undefined> => {
  const [standardId, project, ...promptWords] = words;
  const prompt = promptWords.join(" ").trim();
  const isComplete = standardId !== undefined && project !== undefined && prompt.length > 0;
  if (!isComplete) return usage("runs start", "<standard> <project> <prompt…>");

  const projectId = await findProjectId(session, project);
  if (projectId instanceof WorkOsError) return projectId;
  const run = toResult(await session.client.POST("/api/w/{workspaceId}/runs", { params: workspacePath(session), body: { standardId, projectId, prompt } }));
  if (run instanceof WorkOsError) return run;
  writeLine(`Started ${run.id}. Follow it at ${session.serverUrl}/w/${session.workspaceId}/runs/${run.id}`);
  return undefined;
};

const stopRun = async (session: ServerSession, words: readonly string[]): Promise<WorkOsError | undefined> => {
  const [runId] = words;
  if (runId === undefined) return usage("runs stop", "<run id>");
  const stopped = toResult(await session.client.POST("/api/w/{workspaceId}/runs/{runId}/stop", { params: { path: { workspaceId: session.workspaceId, runId } } }));
  if (stopped instanceof WorkOsError) return stopped;
  writeLine(`Stopped ${runId}.`);
  return undefined;
};

export const runRunsCommand = async (context: CliContext): Promise<WorkOsError | undefined> =>
  withSession(context, async (session, words) => {
    switch (context.commandLine.positionals[0]) {
      case "list":
        return listRuns(session);
      case "start":
        return startRun(session, words);
      case "stop":
        return stopRun(session, words);
      case undefined:
      default:
        return usage("runs", "list | start <standard> <project> <prompt…> | stop <run id>");
    }
  });

const listInbox = async (session: ServerSession): Promise<WorkOsError | undefined> => {
  const items = toResult(await session.client.GET("/api/w/{workspaceId}/inbox", { params: workspacePath(session) }));
  if (items instanceof WorkOsError) return items;
  return writeLines(items.filter((inboxItem) => inboxItem.status === "open").map(formatInboxItem), "Nothing in the inbox.");
};

const answerInbox = async (session: ServerSession, words: readonly string[]): Promise<WorkOsError | undefined> => {
  const [inboxItemId, ...answerWords] = words;
  if (inboxItemId === undefined) return usage("inbox answer", "<item id> reply <text…> | approve [once|run|standard] | reject [reason…] | accept | revise <comment…> | acknowledge");
  const answer = parseInboxAnswer(answerWords);
  if (answer instanceof WorkOsError) return answer;

  const params = { path: { workspaceId: session.workspaceId, inboxItemId } };
  const answered = toResult(await session.client.POST("/api/w/{workspaceId}/inbox/{inboxItemId}/answer", { params, body: { answer } }));
  if (answered instanceof WorkOsError) return answered;
  writeLine(`Answered ${inboxItemId}.`);
  return undefined;
};

export const runInboxCommand = async (context: CliContext): Promise<WorkOsError | undefined> =>
  withSession(context, async (session, words) => {
    switch (context.commandLine.positionals[0]) {
      case "list":
        return listInbox(session);
      case "answer":
        return answerInbox(session, words);
      case undefined:
      default:
        return usage("inbox", "list | answer <item id> …");
    }
  });

const listTriggers = async (session: ServerSession): Promise<WorkOsError | undefined> => {
  const triggers = toResult(await session.client.GET("/api/w/{workspaceId}/triggers", { params: workspacePath(session) }));
  if (triggers instanceof WorkOsError) return triggers;
  return writeLines(triggers.map(formatTrigger), "No triggers yet.");
};

const describeFiring = (firing: { readonly outcome: string; readonly runId: string | null; readonly inboxItemId: string | null; readonly message: string | null }): string => {
  switch (firing.outcome) {
    case "started":
      return `Started run ${firing.runId ?? ""}.`;
    case "observed":
      return `Raised FYI item ${firing.inboxItemId ?? ""}.`;
    default:
      return `Could not fire: ${firing.message ?? "no reason given"}.`;
  }
};

const fireTrigger = async (session: ServerSession, words: readonly string[]): Promise<WorkOsError | undefined> => {
  const [triggerId] = words;
  if (triggerId === undefined) return usage("triggers fire", "<trigger id>");
  const params = { path: { workspaceId: session.workspaceId, triggerId } };
  const firing = toResult(await session.client.POST("/api/w/{workspaceId}/triggers/{triggerId}/fire", { params }));
  if (firing instanceof WorkOsError) return firing;
  writeLine(describeFiring(firing));
  if (firing.outcome === "failed") return new WorkOsError("The trigger did not fire.");
  return undefined;
};

export const runTriggersCommand = async (context: CliContext): Promise<WorkOsError | undefined> =>
  withSession(context, async (session, words) => {
    switch (context.commandLine.positionals[0]) {
      case "list":
        return listTriggers(session);
      case "fire":
        return fireTrigger(session, words);
      case undefined:
      default:
        return usage("triggers", "list | fire <trigger id>");
    }
  });

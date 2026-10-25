import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { setTimeout } from "node:timers/promises";

import type { CliContext } from "../CliContext.ts";
import { SPEECH_POLL_MILLISECONDS } from "../cli.constants.ts";
import { openServerSession, type ServerSession } from "../server/openServerSession.ts";
import { toResult } from "../work/toResult.ts";
import { writeLine } from "../writeLine.ts";
import { describeSpeechFetch } from "./describeSpeechFetch.ts";

type SpeechStatus = Awaited<ReturnType<typeof readStatus>>;

const readStatus = async (session: ServerSession) => toResult(await session.client.GET("/api/speech"));

// Polls until the server has every file, or the fetch failed; prints a line whenever the progress changes.
const waitForFetch = async (session: ServerSession, lastLine: string): Promise<WorkOsError | undefined> => {
  await setTimeout(SPEECH_POLL_MILLISECONDS);
  const status: SpeechStatus = await readStatus(session);
  if (status instanceof WorkOsError) return status;

  const { fetch } = status;
  switch (fetch.status) {
    case "failed":
      return new WorkOsError(`Fetching the speech model failed: ${fetch.message}`);
    case "idle":
      return reportReady(status);
    case "fetching":
      return reportProgress(session, describeSpeechFetch(fetch.file, fetch.receivedBytes), lastLine);
    default:
      return fetch satisfies never;
  }
};

const reportProgress = async (session: ServerSession, line: string, lastLine: string): Promise<WorkOsError | undefined> => {
  if (line !== lastLine) {
    writeLine(line);
  }
  return waitForFetch(session, line);
};

const isAlreadyThere = (status: Exclude<SpeechStatus, WorkOsError>): boolean => status.isReady && status.fetch.status === "idle";

const reportReady = (status: Exclude<SpeechStatus, WorkOsError>): WorkOsError | undefined => {
  if (!status.isReady) return new WorkOsError(`The fetch ended with files missing: ${status.missingFiles.join(", ")}. Run it again to resume.`);

  writeLine(`The speech model ${status.model} is ready in ${status.directory}.`);
  writeLine(`Sizes and SHA-256 of what arrived: ${status.directory}/${status.model}/fetched.json`);
  return undefined;
};

/** D78: `work-os models fetch-speech` has the server fetch the speech model over its own network, resumably. */
export const runModelsCommand = async (context: CliContext): Promise<WorkOsError | undefined> => {
  const [, subcommand] = context.commandLine.positionals;
  if (subcommand !== "fetch-speech") return new InvalidRequestError("Usage: work-os models fetch-speech");

  const session = await openServerSession(context);
  if (session instanceof WorkOsError) return session;
  const started = toResult(await session.client.POST("/api/speech/fetch"));
  if (started instanceof WorkOsError) return started;
  if (isAlreadyThere(started)) return reportReady(started);

  writeLine(`Fetching ${started.model} into ${started.directory}…`);
  return waitForFetch(session, "");
};

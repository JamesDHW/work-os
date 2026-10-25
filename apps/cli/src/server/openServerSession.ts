import type { paths } from "@work-os/api-types/apiSchema";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { readFile, writeFile } from "fs/promises";
import createClient, { type Client } from "openapi-fetch";

import type { CliContext } from "../CliContext.ts";
import { ENVIRONMENT_FILE_MODE, SESSION_COOKIE_PREFIX } from "../cli.constants.ts";
import { issueSignInCode } from "../commands/signInCode.ts";
import { readProfileSettings } from "../profile/readProfileSettings.ts";

export type ServerClient = Client<paths>;

export type ServerSession = {
  readonly client: ServerClient;
  readonly serverUrl: string;
  readonly workspaceId: string;
};

const readSavedToken = async (file: string): Promise<string | null> => {
  const saved = await tryCatchAsync(() => readFile(file, "utf8"));
  if (saved instanceof WorkOsError) return null;
  const token = saved.trim();
  return token.length === 0 ? null : token;
};

const clientWith = (serverUrl: string, token: string): ServerClient => createClient<paths>({ baseUrl: serverUrl, headers: { authorization: `Bearer ${token}` } });

const readSessionCookie = (response: Response): string | null => {
  const cookie = response.headers.getSetCookie().find((header) => header.startsWith(SESSION_COOKIE_PREFIX));
  if (cookie === undefined) return null;
  return cookie.slice(SESSION_COOKIE_PREFIX.length).split(";")[0] ?? null;
};

// The same trust as `work-os sign-in-code` (whoever runs commands as this user can read the server's database): the
// CLI writes itself a one-time code, exchanges it for a session and keeps that session in the profile, mode 600.
const signIn = async (context: CliContext, serverUrl: string): Promise<string | WorkOsError> => {
  const code = await issueSignInCode(context.paths);
  if (code instanceof WorkOsError) return code;

  const client = createClient<paths>({ baseUrl: serverUrl });
  const signedIn = await tryCatchAsync(async () => client.POST("/api/sign-in-code", { body: { code } }));
  if (signedIn instanceof WorkOsError) return new WorkOsError(`The server is not reachable at ${serverUrl}. Start it with: work-os start server`, { cause: signedIn });
  const token = readSessionCookie(signedIn.response);
  if (token === null) return new WorkOsError(`The server refused the CLI's sign-in code (${String(signedIn.response.status)}). The CLI must run on the server's machine.`);

  const saved = await tryCatchAsync(() => writeFile(context.paths.cliSessionFile, token, { mode: ENVIRONMENT_FILE_MODE }));
  return saved instanceof WorkOsError ? saved : token;
};

type SignedInClient = {
  readonly client: ServerClient;
  readonly workspaceIds: readonly string[];
};

const trySession = async (serverUrl: string, token: string): Promise<SignedInClient | null> => {
  const client = clientWith(serverUrl, token);
  const session = await tryCatchAsync(async () => client.GET("/api/session"));
  if (session instanceof WorkOsError) return null;
  const workspaces = session.data?.workspaces;
  if (workspaces === undefined) return null;
  return { client, workspaceIds: workspaces.map((workspace) => workspace.id) };
};

const chooseWorkspace = (context: CliContext, workspaceIds: readonly string[]): string | WorkOsError => {
  const wanted = context.commandLine.workspaceId ?? workspaceIds[0];
  if (wanted === undefined) return new WorkOsError("You have no workspace yet. Open work-os and finish setup first.");
  if (!workspaceIds.includes(wanted)) return new WorkOsError(`Workspace ${wanted} is not one of yours: ${workspaceIds.join(", ")}.`);
  return wanted;
};

const resumeSession = async (context: CliContext, serverUrl: string): Promise<SignedInClient | null> => {
  const savedToken = await readSavedToken(context.paths.cliSessionFile);
  if (savedToken === null) return null;
  return trySession(serverUrl, savedToken);
};

const signInAgain = async (context: CliContext, serverUrl: string): Promise<SignedInClient | WorkOsError> => {
  const token = await signIn(context, serverUrl);
  if (token instanceof WorkOsError) return token;
  const signedIn = await trySession(serverUrl, token);
  if (signedIn === null) return new WorkOsError("Signed in, but the server did not accept the new session.");
  return signedIn;
};

const openSignedInClient = async (context: CliContext, serverUrl: string): Promise<SignedInClient | WorkOsError> => {
  const resumed = await resumeSession(context, serverUrl);
  if (resumed !== null) return resumed;
  return signInAgain(context, serverUrl);
};

/** A client signed in as the server's person, reusing the saved session while it works. */
export const openServerSession = async (context: CliContext): Promise<ServerSession | WorkOsError> => {
  const settings = await readProfileSettings(context.paths);
  if (settings instanceof WorkOsError) return settings;
  const serverUrl = context.commandLine.serverUrl ?? settings.localUrl;

  const signedIn = await openSignedInClient(context, serverUrl);
  if (signedIn instanceof WorkOsError) return signedIn;

  const workspaceId = chooseWorkspace(context, signedIn.workspaceIds);
  if (workspaceId instanceof WorkOsError) return workspaceId;
  return { client: signedIn.client, serverUrl, workspaceId };
};

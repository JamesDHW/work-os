import { createServer, type IncomingMessage, type ServerResponse } from "http";

import { GITHUB_STUB_COMMENT_ROUTE } from "./e2e.constants.ts";

// A few GitHub REST endpoints, enough for the GitHub trigger source and the comment capability. The server reaches it
// through WORK_OS_HTTP_REWRITES (scripts/e2e-server.sh), so nothing leaves the machine.

export type GithubStub = {
  readonly postedComments: readonly string[];
  readonly close: () => Promise<void>;
};

type Reply = { readonly status: number; readonly body: unknown };

const PULL = {
  number: 7,
  title: "Add a login page",
  html_url: "https://github.com/ada/app/pull/7",
  user: { login: "bob" },
  requested_reviewers: [{ login: "ada" }],
  body: "Adds /login.",
  head: { ref: "login" },
  base: { ref: "main" },
};

const READS: Readonly<Record<string, Reply>> = {
  "GET /user": { status: 200, body: { login: "ada" } },
  "GET /repos/ada/app/pulls": { status: 200, body: [PULL] },
  "GET /repos/ada/app/pulls/7": { status: 200, body: PULL },
  "GET /repos/ada/app/issues/comments": { status: 200, body: [] },
  "GET /repos/ada/app/issues/7/comments": { status: 200, body: [] },
};

const readCommentText = async (request: IncomingMessage): Promise<string> => {
  const text = await new Response(request).text();
  const body: unknown = JSON.parse(text);
  const hasBody = typeof body === "object" && body !== null && "body" in body;
  if (!hasBody) return "";

  return typeof body.body === "string" ? body.body : "";
};

const sendJson = (response: ServerResponse, reply: Reply): void => {
  response.writeHead(reply.status, { "content-type": "application/json" });
  response.end(JSON.stringify(reply.body));
};

export const startGithubStub = async (port: number): Promise<GithubStub> => {
  const postedComments: string[] = [];
  const answer = async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    const route = `${request.method ?? "GET"} ${(request.url ?? "").split("?")[0] ?? ""}`;
    if (route === GITHUB_STUB_COMMENT_ROUTE) {
      postedComments.push(await readCommentText(request));
      sendJson(response, { status: 201, body: { html_url: "https://github.com/ada/app/pull/7#issuecomment-1" } });
      return;
    }
    sendJson(response, READS[route] ?? { status: 404, body: { message: "Not Found" } });
  };
  const server = createServer((request, response) => void answer(request, response));
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { postedComments, close: async () => new Promise<void>((resolve) => server.close(() => resolve())) };
};

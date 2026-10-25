import { describe, expect, it } from "vitest";

import type { HttpRequest, HttpResponse } from "@work-os/sdk/HostServices";

import { pollGithub } from "./pollGithub.ts";

const respond = (body: HttpResponse["body"], headers: Readonly<Record<string, string>> = {}): HttpResponse => ({ status: 200, body, headers });

const fakeGithub = (requests: HttpRequest[]) => ({
  send: async (request: HttpRequest): Promise<HttpResponse> => {
    requests.push(request);
    if (request.url.endsWith("/user")) return respond({ login: "ada" });
    if (request.headers["if-none-match"] === "pulls-1") return { status: 304, body: "", headers: {} };
    if (request.url.includes("/pulls?")) {
      return respond(
        [
          { number: 7, title: "Add a login page", html_url: "https://github.com/ada/app/pull/7", user: { login: "bob" }, requested_reviewers: [{ login: "ada" }] },
          { number: 8, title: "Ada's change", html_url: "https://github.com/ada/app/pull/8", user: { login: "ada" }, requested_reviewers: [] },
        ],
        { etag: "pulls-1" },
      );
    }
    return respond([
      { id: 1, body: "@ada can you look?", html_url: "c1", issue_url: "https://api.github.com/repos/ada/app/issues/7", created_at: "t", user: { login: "bob" } },
      { id: 2, body: "Nice work", html_url: "c2", issue_url: "https://api.github.com/repos/ada/app/issues/8", created_at: "t", user: { login: "bob" } },
      { id: 3, body: "Thanks", html_url: "c3", issue_url: "https://api.github.com/repos/ada/app/issues/8", created_at: "t", user: { login: "ada" } },
    ]);
  },
});

const projects = [{ id: "project-1", name: "App", settings: { "github.repository": "ada/app" } }];

describe("pollGithub", () => {
  it("reports review requests, mentions and comments on the user's own pull requests", async () => {
    const requests: HttpRequest[] = [];
    const result = await pollGithub({ http: fakeGithub(requests), secret: "token", projects, state: {}, now: "2026-10-25T09:00:00.000Z" });
    if (result instanceof Error) return expect.unreachable(result.message);

    expect(result.signals.map((signal) => [signal.kind, signal.externalId, signal.projectId])).toEqual([
      ["github.reviewRequested", "ada/app#7:review-requested:ada", "project-1"],
      ["github.mentioned", "comment:1", "project-1"],
      ["github.prCommented", "comment:2", "project-1"],
    ]);
    expect(result.state).toMatchObject({ login: "ada", since: { "ada/app": "2026-10-25T09:00:00.000Z" } });
  });

  it("sends the ETag back and keeps the cached pull requests when nothing changed", async () => {
    const first = await pollGithub({ http: fakeGithub([]), secret: "token", projects, state: {}, now: "2026-10-25T09:00:00.000Z" });
    if (first instanceof Error) return expect.unreachable(first.message);
    const requests: HttpRequest[] = [];

    const second = await pollGithub({ http: fakeGithub(requests), secret: "token", projects, state: first.state, now: "2026-10-25T09:02:00.000Z" });
    if (second instanceof Error) return expect.unreachable(second.message);

    expect(requests.some((request) => request.url.endsWith("/user"))).toBe(false);
    expect(second.signals.filter((signal) => signal.kind === "github.reviewRequested")).toHaveLength(1);
  });
});

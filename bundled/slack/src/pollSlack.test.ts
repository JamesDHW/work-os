import { describe, expect, it } from "vitest";

import type { HttpRequest, HttpResponse } from "@work-os/sdk/HostServices";

import { pollSlack } from "./pollSlack.ts";

type SlackBody = HttpResponse["body"] & object;

const respond = (body: SlackBody): HttpResponse => ({ status: 200, body: { ok: true, ...body }, headers: {} });

const MESSAGES: Readonly<Record<string, SlackBody>> = {
  C1: [
    { ts: "1792922402.000100", user: "U2", text: "<@U1> can you check the deploy?" },
    { ts: "1792922401.000100", user: "U1", text: "Deploying now" },
    { ts: "1792922400.500000", subtype: "channel_join", user: "U3", text: "joined" },
  ],
  D1: [{ ts: "1792922403.000100", user: "U2", text: "Lunch?" }],
};

const fakeSlack = (requests: string[]) => ({
  send: async (request: HttpRequest): Promise<HttpResponse> => {
    const url = new URL(request.url);
    const method = url.pathname.split("/").at(-1) ?? "";
    requests.push(`${method} ${url.searchParams.get("channel") ?? ""}`.trim());
    switch (method) {
      case "auth.test":
        return respond({ user_id: "U1", user: "ada", team: "Acme", url: "https://acme.slack.com/" });
      case "users.conversations":
        return respond({ channels: [{ id: "C1", name: "general" }, { id: "D1", is_im: true, user: "U2" }] });
      case "conversations.history":
        return respond({ messages: MESSAGES[url.searchParams.get("channel") ?? ""] ?? [] });
      case "conversations.replies":
        return respond({ messages: [{ ts: "1792922401.000100", user: "U1", text: "Deploying now" }, { ts: "1792922404.000100", user: "U2", thread_ts: "1792922401.000100", text: "Done?" }] });
      case "users.info":
        return respond({ user: { name: "bob", real_name: "Bob Smith", profile: { display_name: "" } } });
      default:
        return { status: 404, body: "", headers: {} };
    }
  },
});

const projects = [{ id: "project-1", name: "App", settings: { "slack.channel": "#general" } }];
const credential = JSON.stringify({ botToken: "xoxb-1" });

describe("pollSlack", () => {
  it("starts each conversation at the first poll, so connecting does not replay history", async () => {
    const requests: string[] = [];
    const result = await pollSlack({ http: fakeSlack(requests), secret: credential, projects, state: {}, now: "2026-10-25T10:00:00.000Z" });
    if (result instanceof Error) return expect.unreachable(result.message);

    expect(result.signals).toEqual([]);
    expect(requests).toEqual(["auth.test", "users.conversations"]);
    expect(result.state).toMatchObject({ me: { userId: "U1" }, cursors: { C1: "1792922400.000000", D1: "1792922400.000000" } });
  });

  it("reports mentions and direct messages, tracks the user's own threads and reads their replies next time", async () => {
    const state = { me: { userId: "U1", teamUrl: "https://acme.slack.com/" }, cursors: { C1: "1792922400.000000", D1: "1792922400.000000" } };
    const first = await pollSlack({ http: fakeSlack([]), secret: credential, projects, state, now: "2026-10-25T10:01:00.000Z" });
    if (first instanceof Error) return expect.unreachable(first.message);

    expect(first.signals.map((signal) => [signal.kind, signal.externalId, signal.projectId, signal.title])).toEqual([
      ["slack.mentioned", "C1:1792922402.000100", "project-1", "Bob Smith mentioned you in #general: <@U1> can you check the deploy?"],
      ["slack.dm", "D1:1792922403.000100", null, "Bob Smith sent you a message: Lunch?"],
    ]);
    expect(first.signals[1]?.payload).toMatchObject({ channel: "D1", isDirect: true, mentionsMe: false, from: "Bob Smith" });
    expect(first.state).toMatchObject({ threads: [{ channel: "C1", threadTs: "1792922401.000100" }], userNames: { U2: "Bob Smith" } });

    const second = await pollSlack({ http: fakeSlack([]), secret: credential, projects, state: first.state, now: "2026-10-25T10:02:00.000Z" });
    if (second instanceof Error) return expect.unreachable(second.message);
    expect(second.signals.filter((signal) => signal.kind === "slack.threadReply").map((signal) => [signal.externalId, signal.url])).toEqual([
      ["C1:1792922404.000100", "https://acme.slack.com/archives/C1/p1792922404000100?thread_ts=1792922401.000100&cid=C1"],
    ]);
  });
});

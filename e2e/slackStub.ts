import { createServer, type IncomingMessage, type ServerResponse } from "http";

// The Slack Web API methods the Slack package calls. The first history read after a channel's first poll returns one
// message that mentions the user, so the e2e test sees exactly one signal. Sent messages are kept for the test to read.

export type SlackStub = {
  readonly postedMessages: readonly string[];
  readonly close: () => Promise<void>;
};

const isRecord = (value: unknown): value is object => typeof value === "object" && value !== null;

const readBody = async (request: IncomingMessage): Promise<Readonly<Record<string, unknown>>> => {
  const text = await new Response(request).text();
  const body: unknown = text.length === 0 ? {} : JSON.parse(text);
  return isRecord(body) ? Object.fromEntries(Object.entries(body)) : {};
};

const sendJson = (response: ServerResponse, body: Readonly<Record<string, unknown>>): void => {
  response.writeHead(200, { "content-type": "application/json" });
  response.end(JSON.stringify({ ok: true, ...body }));
};

export const startSlackStub = async (port: number): Promise<SlackStub> => {
  const postedMessages: string[] = [];
  const delivered = { mention: false };
  const answer = async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    const url = new URL(request.url ?? "/", "http://stub");
    const method = url.pathname.replace("/api/", "");
    switch (method) {
      case "auth.test":
        return sendJson(response, { user_id: "U1", user: "ada", team: "Acme", url: "https://acme.slack.com/" });
      case "users.conversations":
        return sendJson(response, { channels: [{ id: "C1", name: "general" }] });
      case "conversations.history": {
        const oldest = Number(url.searchParams.get("oldest") ?? "0");
        if (delivered.mention) return sendJson(response, { messages: [] });
        delivered.mention = true;
        return sendJson(response, { messages: [{ ts: (oldest + 1).toFixed(6), user: "U2", text: "<@U1> can you check the deploy?" }] });
      }
      case "conversations.replies":
        return sendJson(response, { messages: [] });
      case "users.info":
        return sendJson(response, { user: { name: "bob", real_name: "Bob" } });
      case "chat.postMessage": {
        const body = await readBody(request);
        postedMessages.push(typeof body["text"] === "string" ? body["text"] : "");
        return sendJson(response, { channel: "C1", ts: "1792922500.000100" });
      }
      default:
        return sendJson(response, {});
    }
  };
  const server = createServer((request, response) => void answer(request, response));
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { postedMessages, close: async () => new Promise<void>((resolve) => server.close(() => resolve())) };
};

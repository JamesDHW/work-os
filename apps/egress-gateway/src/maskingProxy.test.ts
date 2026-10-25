import http, { type IncomingMessage, type Server, type ServerResponse } from "http";
import https from "https";
import tls from "tls";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { toRunId } from "@work-os/domain/identifiers/Identifiers";

import { createAllowlists, type Allowlists } from "./allowlists.state.ts";
import { createCertificateAuthority, type CertificateAuthority } from "./createCertificateAuthority.ts";
import { createProxyServer } from "./createProxyServer.ts";
import { hashSecret } from "./hashSecret.ts";

const SECRET = "sk_live_abcdef0123456789";
const SALT = "run-salt-0123456789";
const runId = toRunId("run-1");

type Echo = { readonly url: string; readonly authorization: string; readonly body: string };

const isEcho = (value: unknown): value is Echo =>
  typeof value === "object" && value !== null && "url" in value && "authorization" in value && "body" in value && typeof value.url === "string" && typeof value.body === "string";

const parseEcho = (text: string): Echo | null => {
  const parsed: unknown = text.startsWith("{") ? JSON.parse(text) : null;
  return isEcho(parsed) ? parsed : null;
};

type Setup = {
  readonly allowlists: Allowlists;
  readonly authority: CertificateAuthority;
  readonly proxyPort: number;
  readonly plainPort: number;
  /** 0 when openssl is missing and HTTPS cannot be inspected. */
  readonly securePort: number;
  readonly servers: readonly Server[];
};

const fixture = new Map<"setup", Setup>();

const answerWithEcho = async (incoming: IncomingMessage, response: ServerResponse): Promise<void> => {
  const body = await new Response(incoming).text();
  response.end(JSON.stringify({ url: incoming.url ?? "", authorization: incoming.headers.authorization ?? "", body } satisfies Echo));
};

const isAddressInfo = (address: ReturnType<Server["address"]>): address is Exclude<ReturnType<Server["address"]>, string | null> => typeof address === "object" && address !== null;

const portOf = (server: Server): number => {
  const address = server.address();
  return isAddressInfo(address) ? address.port : 0;
};

const listenIfAny = async (server: Server | null): Promise<number> => {
  if (server === null) return 0;

  return listen(server);
};

const listen = async (server: Server): Promise<number> =>
  new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(portOf(server)));
  });

const startSecureEcho = async (authority: CertificateAuthority): Promise<Server | null> => {
  if (!authority.canInspectTls) return null;
  const pem = await authority.certificateFor("127.0.0.1");
  if (pem instanceof Error) return null;

  return https.createServer(pem, (incoming, response) => void answerWithEcho(incoming, response));
};

beforeAll(async () => {
  const authority = await createCertificateAuthority();
  const plain = http.createServer((incoming, response) => void answerWithEcho(incoming, response));
  const secure = await startSecureEcho(authority);
  const plainPort = await listen(plain);
  const securePort = await listenIfAny(secure);
  const allowlists = createAllowlists([plainPort, securePort]);
  allowlists.set("127.0.0.1", runId, ["127.0.0.1"], { salt: SALT, secrets: [{ hash: hashSecret(SALT, SECRET), origin: "./.env" }], inspectTls: true });
  const proxy = createProxyServer({ allowlists, authority, upstreamCa: authority.certificate });
  const proxyPort = await listen(proxy);
  fixture.set("setup", { allowlists, authority, proxyPort, plainPort, securePort, servers: [plain, proxy, ...(secure === null ? [] : [secure])] });
});

afterAll(() => {
  for (const server of fixture.get("setup")?.servers ?? []) {
    server.close();
  }
});

const readEcho = async (response: IncomingMessage): Promise<Echo | null> => parseEcho(await new Response(response).text());

const sendPlain = async (setup: Setup): Promise<Echo | null> =>
  new Promise((resolve, reject) => {
    const path = `http://127.0.0.1:${String(setup.plainPort)}/charge?key=${SECRET}`;
    const answer = async (response: IncomingMessage): Promise<void> => resolve(await readEcho(response));
    const outgoing = http.request({ host: "127.0.0.1", port: setup.proxyPort, method: "POST", path, headers: { authorization: `Bearer ${SECRET}` } }, (response) => void answer(response));
    outgoing.on("error", reject);
    outgoing.end(JSON.stringify({ apiKey: SECRET, amount: 100 }));
  });

const sendThroughTunnel = async (setup: Setup): Promise<Echo | null> =>
  new Promise((resolve, reject) => {
    const connectRequest = http.request({ host: "127.0.0.1", port: setup.proxyPort, method: "CONNECT", path: `127.0.0.1:${String(setup.securePort)}` });
    connectRequest.on("connect", (_response, socket) => {
      const body = `{"key":"${SECRET}"}`;
      const secure = tls.connect({ socket, ca: setup.authority.certificate ?? "", servername: "localhost", checkServerIdentity: () => undefined }, () => {
        secure.write(`POST /charge HTTP/1.1\r\nHost: 127.0.0.1\r\nAuthorization: Bearer ${SECRET}\r\nContent-Length: ${String(body.length)}\r\nConnection: close\r\n\r\n${body}`);
      });
      const chunks: Buffer[] = [];
      secure.on("data", (chunk: Buffer) => chunks.push(chunk));
      secure.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(parseEcho(text.slice(text.indexOf("\r\n\r\n") + 4)));
      });
      secure.on("error", reject);
    });
    connectRequest.on("error", reject);
    connectRequest.end();
  });

describe("the masking proxy", () => {
  it("masks a protected secret in a plain request's path, headers and body, and reports where it came from", async () => {
    const setup = fixture.get("setup");
    if (setup === undefined) return expect.unreachable("beforeAll did not run");

    expect(await sendPlain(setup)).toEqual({ url: "/charge?key=[masked]", authorization: "Bearer [masked]", body: '{"apiKey":"[masked]","amount":100}' });
    expect(setup.allowlists.drainMasked()).toEqual([{ runId, host: "127.0.0.1", origin: "./.env" }]);
  });

  it("masks inside HTTPS when the run allows inspection and openssl is there", async (context) => {
    const setup = fixture.get("setup");
    if (setup === undefined) return expect.unreachable("beforeAll did not run");
    context.skip(setup.securePort === 0, "openssl is not installed");

    expect(await sendThroughTunnel(setup)).toEqual({ url: "/charge", authorization: "Bearer [masked]", body: '{"key":"[masked]"}' });
    expect(setup.allowlists.drainMasked()).toEqual([{ runId, host: "127.0.0.1", origin: "./.env" }]);
  });
});

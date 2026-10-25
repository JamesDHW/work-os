import { WorkOsError } from "@work-os/shared/WorkOsError";
import http, { type IncomingHttpHeaders, type IncomingMessage, type ServerResponse } from "http";
import https from "https";
import { buffer } from "stream/consumers";

import type { Allowlists } from "./allowlists.state.ts";
import { HOP_HEADERS, MAX_MASKED_BODY_BYTES } from "./gateway.constants.ts";
import { maskSecrets, type RunProtection } from "./maskSecrets.ts";

export type ForwardTarget = {
  readonly protocol: "http:" | "https:";
  readonly host: string;
  readonly port: number;
  /** Path and query, already as the client sent them. */
  readonly path: string;
};

export type ForwardOptions = {
  readonly allowlists: Allowlists;
  /** Extra certificate authorities for upstream servers, for tests; production uses the system's. */
  readonly upstreamCa: string | null;
};

type Masked<Value> = { readonly value: Value; readonly origins: readonly string[] };

const isForwardedHeader = (name: string, value: string | string[] | undefined): value is string | string[] => value !== undefined && !HOP_HEADERS.has(name);

const maskHeaders = (headers: IncomingHttpHeaders, protection: RunProtection): Masked<Record<string, string | string[]>> => {
  const entries = Object.entries(headers).flatMap(([name, value]) => (isForwardedHeader(name, value) ? [[name, value] as const] : []));
  const masked = entries.map(([name, value]) => {
    const values = Array.isArray(value) ? value : [value];
    const results = values.map((text) => maskSecrets(text, protection));
    return { name, value: Array.isArray(value) ? results.map((result) => result.text) : (results[0]?.text ?? ""), origins: results.flatMap((result) => result.origins) };
  });
  return { value: Object.fromEntries(masked.map((header) => [header.name, header.value])), origins: masked.flatMap((header) => header.origins) };
};

const readBody = async (incoming: IncomingMessage): Promise<Buffer | WorkOsError> => {
  const declared = Number(incoming.headers["content-length"] ?? "0");
  if (declared > MAX_MASKED_BODY_BYTES) return new WorkOsError("The request body is too large for the gateway to check for secrets.");

  const body = await buffer(incoming);
  if (body.length > MAX_MASKED_BODY_BYTES) return new WorkOsError("The request body is too large for the gateway to check for secrets.");
  return body;
};

/** Text bodies are masked; a body that is not valid UTF-8 is passed on as it is (secrets are text). */
const maskBody = (body: Buffer, protection: RunProtection): Masked<Buffer> => {
  const text = body.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(body)) return { value: body, origins: [] };

  const masked = maskSecrets(text, protection);
  if (masked.origins.length === 0) return { value: body, origins: [] };
  return { value: Buffer.from(masked.text, "utf8"), origins: masked.origins };
};

/**
 * Sends one request on to the server with every protected secret in its path, headers and body replaced by [masked],
 * and records each secret found (D67). Without protection the request streams through untouched.
 */
export const forwardMasked = async (options: ForwardOptions, incoming: IncomingMessage, response: ServerResponse, target: ForwardTarget, protection: (RunProtection & { readonly runId: string }) | null): Promise<undefined> => {
  const send = target.protocol === "https:" ? https.request : http.request;
  const tls = upstreamTls(options, target);
  const base = { host: target.host, port: target.port, method: incoming.method, servername: target.host, ...tls };
  if (protection === null) {
    const upstream = send({ ...base, path: target.path, headers: incoming.headers }, (upstreamResponse) => pipeBack(upstreamResponse, response));
    upstream.on("error", () => response.writeHead(502).end("The upstream request failed.\n"));
    incoming.pipe(upstream);
    return undefined;
  }

  const body = await readBody(incoming);
  if (body instanceof WorkOsError) {
    response.writeHead(413, { "x-work-os-egress": "too-large" }).end(`${body.message}\n`);
    return undefined;
  }
  const path = maskSecrets(target.path, protection);
  const headers = maskHeaders(incoming.headers, protection);
  const maskedBody = maskBody(body, protection);
  const origins = [...new Set([...path.origins, ...headers.origins, ...maskedBody.origins])];
  for (const origin of origins) {
    options.allowlists.recordMasked({ runId: protection.runId, host: target.host, origin });
  }
  const upstream = send({ ...base, path: path.text, headers: { ...headers.value, "content-length": String(maskedBody.value.length) } }, (upstreamResponse) => pipeBack(upstreamResponse, response));
  upstream.on("error", () => response.writeHead(502).end("The upstream request failed.\n"));
  upstream.end(maskedBody.value);
  return undefined;
};

const upstreamTls = (options: ForwardOptions, target: ForwardTarget): { readonly ca?: string } => {
  const { upstreamCa } = options;
  if (target.protocol !== "https:") return {};

  return upstreamCa === null ? {} : { ca: upstreamCa };
};

// The connection to the client is the gateway's own, so its keep-alive and framing headers are not the server's to set.
const pipeBack = (upstreamResponse: IncomingMessage, response: ServerResponse): void => {
  const headers = Object.fromEntries(Object.entries(upstreamResponse.headers).filter(([name, value]) => isForwardedHeader(name, value)));
  response.writeHead(upstreamResponse.statusCode ?? 502, headers);
  upstreamResponse.pipe(response);
};

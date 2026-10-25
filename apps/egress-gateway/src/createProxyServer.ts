import { createServer, type IncomingMessage, type Server, type ServerResponse } from "http";
import { connect, type Socket } from "net";
import { TLSSocket } from "tls";

import type { Allowlists } from "./allowlists.state.ts";
import type { CertificateAuthority } from "./createCertificateAuthority.ts";
import { forwardMasked, type ForwardOptions, type ForwardTarget } from "./forwardMasked.ts";

export type ProxyOptions = ForwardOptions & {
  readonly authority: CertificateAuthority;
};

type InterceptedTarget = { readonly host: string; readonly port: number; readonly sourceIp: string };

// Plain HTTP requests are always checked for secrets. HTTPS is a tunnel the gateway cannot see into, unless the run
// allows inspection and the gateway can mint certificates: then the tunnel ends at the gateway, which reads each
// request, masks it and sends it on over a new TLS connection (D67, D69).
export const createProxyServer = (options: ProxyOptions): Server => {
  const intercepted = new WeakMap<Socket, InterceptedTarget>();
  const interceptServer = createServer((incoming, response) => void forwardIntercepted(options, intercepted, incoming, response));
  const server = createServer((incoming, response) => void forwardPlainRequest(options, incoming, response));
  server.on("connect", (incoming: IncomingMessage, clientSocket: Socket, head: Buffer) => void openTunnel({ options, interceptServer, intercepted, incoming, clientSocket, head }));
  return server;
};

type TunnelRequest = {
  readonly options: ProxyOptions;
  readonly interceptServer: Server;
  readonly intercepted: WeakMap<Socket, InterceptedTarget>;
  readonly incoming: IncomingMessage;
  readonly clientSocket: Socket;
  readonly head: Buffer;
};

const openTunnel = async (tunnel: TunnelRequest): Promise<undefined> => {
  const [host = "", portText = "443"] = (tunnel.incoming.url ?? "").split(":");
  const port = Number(portText);
  const sourceIp = tunnel.incoming.socket.remoteAddress ?? "";
  const decision = tunnel.options.allowlists.decide(sourceIp, host, port);
  tunnel.clientSocket.on("error", () => tunnel.clientSocket.destroy());
  if (!decision.isAllowed) {
    tunnel.clientSocket.end(`HTTP/1.1 403 Forbidden\r\nX-Work-Os-Egress: blocked\r\n\r\n${decision.reason}\n`);
    return undefined;
  }

  const protection = tunnel.options.allowlists.protectionFor(sourceIp);
  const shouldInspect = protection?.inspectTls === true && tunnel.options.authority.canInspectTls;
  if (shouldInspect) return intercept(tunnel, { host, port, sourceIp });

  const upstream = connect(port, host, () => {
    tunnel.clientSocket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
    upstream.write(tunnel.head);
    upstream.pipe(tunnel.clientSocket);
    tunnel.clientSocket.pipe(upstream);
  });
  upstream.on("error", () => tunnel.clientSocket.destroy());
  tunnel.clientSocket.on("error", () => upstream.destroy());
  return undefined;
};

const intercept = async (tunnel: TunnelRequest, target: InterceptedTarget): Promise<undefined> => {
  const secureContext = await tunnel.options.authority.secureContextFor(target.host);
  if (secureContext instanceof Error) {
    tunnel.clientSocket.end(`HTTP/1.1 502 Bad Gateway\r\nX-Work-Os-Egress: no-certificate\r\n\r\n${secureContext.message}\n`);
    return undefined;
  }

  // Clients wait for the 200 before their TLS hello, so bytes sent with the CONNECT are not something to decrypt.
  if (tunnel.head.length > 0) {
    tunnel.clientSocket.end("HTTP/1.1 400 Bad Request\r\n\r\nSend the TLS handshake after the tunnel is open.\n");
    return undefined;
  }
  tunnel.clientSocket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
  const decrypted = new TLSSocket(tunnel.clientSocket, { isServer: true, secureContext, ALPNProtocols: ["http/1.1"] });
  decrypted.on("error", () => decrypted.destroy());
  tunnel.intercepted.set(decrypted, target);
  tunnel.interceptServer.emit("connection", decrypted);
  return undefined;
};

const forwardIntercepted = async (options: ProxyOptions, intercepted: WeakMap<Socket, InterceptedTarget>, incoming: IncomingMessage, response: ServerResponse): Promise<undefined> => {
  const target = intercepted.get(incoming.socket);
  if (target === undefined) {
    response.writeHead(400).end("Unknown tunnel.\n");
    return undefined;
  }

  const forward: ForwardTarget = { protocol: "https:", host: target.host, port: target.port, path: incoming.url ?? "/" };
  return forwardMasked(options, incoming, response, forward, options.allowlists.protectionFor(target.sourceIp));
};

const forwardPlainRequest = async (options: ProxyOptions, incoming: IncomingMessage, response: ServerResponse): Promise<undefined> => {
  const target = parseProxyTarget(incoming.url ?? "");
  if (target === null) {
    response.writeHead(400).end("The gateway only accepts proxy requests.\n");
    return undefined;
  }
  const sourceIp = incoming.socket.remoteAddress ?? "";
  const port = Number(target.port === "" ? "80" : target.port);
  const decision = options.allowlists.decide(sourceIp, target.hostname, port);
  if (!decision.isAllowed) {
    response.writeHead(403, { "x-work-os-egress": "blocked" }).end(`${decision.reason}\n`);
    return undefined;
  }

  const forward: ForwardTarget = { protocol: "http:", host: target.hostname, port, path: `${target.pathname}${target.search}` };
  return forwardMasked(options, incoming, response, forward, options.allowlists.protectionFor(sourceIp));
};

const parseProxyTarget = (url: string): URL | null => {
  if (!URL.canParse(url)) return null;

  return new URL(url);
};

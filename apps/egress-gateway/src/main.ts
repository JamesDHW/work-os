import process from "process";

import { createAllowlists } from "./allowlists.state.ts";
import { createCertificateAuthority } from "./createCertificateAuthority.ts";
import { createControlServer } from "./createControlServer.ts";
import { createProxyServer } from "./createProxyServer.ts";
import { CONTROL_PORT, PROXY_PORT } from "./gateway.constants.ts";

const token = process.env["WORK_OS_EGRESS_TOKEN"] ?? "";
if (token.length === 0) {
  process.stderr.write("WORK_OS_EGRESS_TOKEN is required.\n");
  process.exit(1);
}

const allowlists = createAllowlists();
const authority = await createCertificateAuthority();
createProxyServer({ allowlists, authority, upstreamCa: null }).listen(PROXY_PORT, "0.0.0.0");
createControlServer(allowlists, authority, token).listen(CONTROL_PORT, "0.0.0.0");
const inspection = authority.canInspectTls ? "HTTPS inspection available" : `HTTPS inspection unavailable (${authority.reason ?? ""})`;
process.stdout.write(`work-os egress gateway: proxy :${PROXY_PORT}, control :${CONTROL_PORT}, ${inspection}\n`);

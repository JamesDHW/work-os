export const PROXY_PORT = 3128;
export const CONTROL_PORT = 3129;
export const ALLOWED_PORTS: readonly number[] = [80, 443];
export const BLOCKED_REPORT_LIMIT = 500;
export const IPV4_MAPPED_PREFIX = "::ffff:";
export const MAX_CONTROL_BODY_BYTES = 1_000_000;
/** Request bodies up to this size are read whole and masked; larger ones are refused for a protected run. */
export const MAX_MASKED_BODY_BYTES = 10_000_000;
/** Certificates the gateway mints for intercepted hosts are valid this long. */
export const LEAF_CERTIFICATE_DAYS = 30;
export const CA_CERTIFICATE_DAYS = 3650;
export const OPENSSL_TIMEOUT_MILLISECONDS = 15_000;

export const HOST_PATTERN = /^[A-Za-z0-9.-]{1,253}$/u;

/** The certificate authority's request settings for `openssl req -x509`. */
export const CA_CONFIG = ["[req]", "distinguished_name = dn", "prompt = no", "[dn]", "CN = work-os egress gateway", "[ca]", "basicConstraints = critical,CA:TRUE", "keyUsage = critical,keyCertSign,cRLSign", "subjectKeyIdentifier = hash", ""].join("\n");

/** Headers about the connection to the gateway, which are not sent on. */
export const HOP_HEADERS: ReadonlySet<string> = new Set(["proxy-connection", "proxy-authorization", "connection", "keep-alive", "transfer-encoding", "upgrade", "te", "trailer"]);

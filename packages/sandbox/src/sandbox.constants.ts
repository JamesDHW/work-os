export const MAX_OUTPUT_BYTES = 25_000_000;
export const KILL_GRACE_MILLISECONDS = 2000;
export const WORKSPACE_MOUNT_PATH = "/workspace";
export const EGRESS_NETWORK = "work-os-egress";
export const EGRESS_GATEWAY_CONTAINER = "work-os-egress-gateway";
export const EGRESS_PROXY_PORT = 3128;
export const EGRESS_CONTROL_PORT = 3129;
export const RUN_LABEL = "work-os.run";
export const WORKSPACE_LABEL = "work-os.workspace";
export const MANIFEST_SKIPPED_FOLDERS: readonly string[] = [".git", "node_modules"];
export const HASHED_FILE_SIZE_LIMIT = 5_000_000;
export const DOCKER_COMMAND_TIMEOUT_SECONDS = 120;
export const DEVCONTAINER_UP_TIMEOUT_SECONDS = 1800;
export const GIT_COMMAND_TIMEOUT_SECONDS = 300;
export const OUTPUT_COMPACTION_CHUNKS = 256;
export const MILLISECONDS_PER_SECOND = 1000;
export const GATEWAY_HEALTH_ATTEMPTS = 40;
export const GATEWAY_HEALTH_INTERVAL_MILLISECONDS = 250;
export const GATEWAY_IMAGE_LABEL = "work-os.egress-gateway";
/** Secret files larger than this are not read for values (D67): keys and .env files are small. */
export const SECRET_FILE_SIZE_LIMIT = 65_536;
export const SECRET_FILE_COUNT_LIMIT = 100;
/** Where a run container finds the gateway's certificate when the gateway inspects HTTPS (D67, D69). */
export const EGRESS_CA_CONTAINER_PATH = "/etc/work-os/egress-ca.pem";
/** System certificate bundles the certificate is appended to, as root, after the container starts. */
export const SYSTEM_CA_BUNDLES: readonly string[] = ["/etc/ssl/certs/ca-certificates.crt", "/etc/pki/tls/certs/ca-bundle.crt", "/etc/ssl/cert.pem"];

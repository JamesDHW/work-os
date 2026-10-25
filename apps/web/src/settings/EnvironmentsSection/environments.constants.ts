export const ENVIRONMENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/u;

/** The starting devcontainer.json of a new environment: the default image and no network. */
export const NEW_ENVIRONMENT_DEVCONTAINER = { image: "mcr.microsoft.com/devcontainers/base:ubuntu-24.04", customizations: { workos: { egress: [] } } } as const;

/** How an allowlist entry names a host group (D77), and how a host stands for its subdomains. */
export const GROUP_PREFIX = "group:";
export const WILDCARD_PREFIX = "*.";

export const TEST_EXPECT_OPTIONS = [
  { value: "allow", label: "must be allowed" },
  { value: "block", label: "must be blocked" },
] as const;

export const REQUEST_TABLE_COLUMNS = [
  { id: "host", label: "Host" },
  { id: "outcome", label: "Outcome" },
  { id: "count", label: "Times" },
  { id: "last", label: "Last run" },
  { id: "actions", label: "" },
] as const;

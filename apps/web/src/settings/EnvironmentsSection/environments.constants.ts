export const ENVIRONMENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/u;

/** The starting devcontainer.json of a new environment: the default image and no network. */
export const NEW_ENVIRONMENT_DEVCONTAINER = { image: "mcr.microsoft.com/devcontainers/base:ubuntu-24.04", customizations: { workos: { egress: [] } } } as const;

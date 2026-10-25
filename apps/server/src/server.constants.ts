export const PUSH_SUBJECT_FALLBACK = "mailto:work-os@localhost";
export const SERVER_VERSION = "0.1.0";
export const RELYING_PARTY_NAME = "work-os";
export const LM_STUDIO_SEED_NAME = "LM Studio";
export const LOOPBACK_HOSTS: readonly string[] = ["127.0.0.1", "localhost", "::1"];

/** D79: how often every connected machine removes the containers of ended runs. */
export const ENVIRONMENT_SWEEP_MILLISECONDS = 10 * 60_000;

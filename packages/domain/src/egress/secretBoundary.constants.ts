/** Files whose values are treated as secrets unless the environment names others (`customizations.workos.secretFiles`). */
export const DEFAULT_SECRET_FILES: readonly string[] = [".env", ".env.*", "*.env", "*.pem", "*.key", "id_rsa", "id_ecdsa", "id_ed25519", "credentials", "credentials.json", "secrets.json", ".npmrc", ".netrc", ".pypirc"];

/** Tokens the gateway hashes and compares: shorter ones are rarely secrets, longer ones are payload. */
export const MINIMUM_SECRET_LENGTH = 16;

export const MAXIMUM_SECRET_LENGTH = 128;

/** Characters a token may contain; anything else (spaces, quotes, commas, braces, ampersands) ends it. */
export const TOKEN_PATTERN = /[A-Za-z0-9_\-+/=.~:]+/gu;

/** Inside a token, a key and its value are often joined by one of these (`token=…`, `Bearer:…`, `user:pass`). */
export const TOKEN_SEPARATORS = /[=:]/u;

/** Replaces each masked secret in a request. */
export const MASK_TEXT = "[masked]";

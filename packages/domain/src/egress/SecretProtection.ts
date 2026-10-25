/** A secret the egress gateway must not let leave, known only by its salted hash (D67). */
export type ProtectedSecret = {
  readonly hash: string;
  /** Where it came from, for the observation: a file in the project ("./.env") or a connection ("connection:github"). */
  readonly origin: string;
};

/** What a run's container must not send: server-held credentials of its connections, and secrets found in its folder. */
export type SecretProtection = {
  /** Fresh for every run, so a hash means nothing outside it. */
  readonly salt: string;
  readonly secrets: readonly ProtectedSecret[];
  /** File names (with * wildcards) whose values the runner hashes from the project folder at run start. */
  readonly secretFiles: readonly string[];
  /** Whether the gateway may decrypt HTTPS from this run to mask inside it; without it only plain HTTP is masked. */
  readonly inspectTls: boolean;
};

/** One request the gateway changed: which run, which host, and which secret's origin it found. */
export type MaskedEgress = {
  readonly runId: string;
  readonly host: string;
  readonly origin: string;
};

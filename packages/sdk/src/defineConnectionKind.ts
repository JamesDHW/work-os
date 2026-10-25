import type { CapabilityError } from "./CapabilityError.ts";
import type { HttpClient } from "./HostServices.ts";

/** One thing the person pastes or types when adding a connection of this kind. */
export type ConnectionField = {
  readonly name: string;
  readonly label: string;
  readonly help: string;
  /** Shown as a password field and never sent back to the browser. */
  readonly isSecret: boolean;
  readonly isOptional: boolean;
  /** `lines` is a multi-line text, such as one calendar per line. */
  readonly input: "text" | "number" | "lines";
  readonly placeholder: string;
};

export type ConnectionTest = {
  /** The connection's credential as its adapter reads it (see `pastedCredential`). */
  readonly secret: string;
  readonly http: HttpClient;
};

/**
 * A kind of connection a package's capabilities and trigger sources use (D64). A kind with one field stores that
 * field's value as the secret; a kind with several stores them as one JSON object.
 */
export type ConnectionKind = {
  readonly kind: string;
  readonly label: string;
  readonly help: string;
  readonly fields: readonly ConnectionField[];
  /** Signs in with the credential and says what it saw ("Signed in as ada"), without changing anything. */
  readonly test: (test: ConnectionTest) => Promise<string | CapabilityError>;
};

export const defineConnectionKind = (kind: ConnectionKind): ConnectionKind => kind;

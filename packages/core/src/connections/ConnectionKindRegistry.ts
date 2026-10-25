import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type ConnectionFieldDefinition = {
  readonly name: string;
  readonly label: string;
  readonly help: string;
  readonly isSecret: boolean;
  readonly isOptional: boolean;
  readonly input: "text" | "number" | "lines";
  readonly placeholder: string;
};

export type ConnectionKindDefinition = {
  readonly kind: string;
  readonly label: string;
  readonly help: string;
  readonly fields: readonly ConnectionFieldDefinition[];
};

export type ConnectionKindImplementation = {
  readonly definition: ConnectionKindDefinition;
  /** Signs in with the secret and says what it saw. */
  readonly test: (secret: string) => Promise<string | WorkOsError>;
};

/** The connection kinds the bundled packages a workspace extends declare (D64). */
export type ConnectionKindRegistry = {
  readonly listConnectionKinds: (workspaceId: WorkspaceId) => Promise<readonly ConnectionKindImplementation[] | WorkOsError>;
};

import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { toConnectionId } from "@work-os/domain/identifiers/Identifiers";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { RandomSource } from "../system/RandomSource.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import { composeConnectionSecret } from "./composeConnectionSecret.ts";
import type { Connection } from "./Connection.ts";
import type { ConnectionKindRegistry } from "./ConnectionKindRegistry.ts";
import type { ConnectionStore } from "./ConnectionStore.ts";
import type { SecretVault } from "./SecretVault.ts";

/** A bare secret (a token, as the CLI and older clients send it), or the kind's fields as the form collects them. */
export type ConnectionCredentialInput = { readonly kind: "secret"; readonly secret: string } | { readonly kind: "fields"; readonly fields: Readonly<Record<string, string>> };

export type CreateConnectionInput = {
  readonly workspaceId: WorkspaceId;
  readonly kind: string;
  readonly label: string;
  readonly credential: ConnectionCredentialInput;
};

type CreateConnectionDependencies = {
  readonly connectionStore: Pick<ConnectionStore, "createConnection">;
  readonly secretVault: Pick<SecretVault, "sealSecret">;
  readonly connectionKindRegistry: ConnectionKindRegistry;
  readonly randomSource: Pick<RandomSource, "createId">;
  readonly clock: SystemClock;
};

export type CreateConnection = (input: CreateConnectionInput) => Promise<Connection | WorkOsError>;

export const createCreateConnection = (dependencies: CreateConnectionDependencies): CreateConnection => {
  return async (input) => {
    const secret = await composeSecret(dependencies, input);
    if (secret instanceof WorkOsError) return secret;
    const sealedSecret = await dependencies.secretVault.sealSecret(secret);
    if (sealedSecret instanceof WorkOsError) return sealedSecret;

    return dependencies.connectionStore.createConnection({
      id: toConnectionId(dependencies.randomSource.createId()),
      workspaceId: input.workspaceId,
      kind: input.kind,
      label: input.label,
      createdAt: dependencies.clock.now(),
      sealedSecret,
    });
  };
};

const composeSecret = async (dependencies: CreateConnectionDependencies, input: CreateConnectionInput): Promise<string | WorkOsError> => {
  const { credential } = input;
  if (credential.kind === "secret") return credential.secret;

  const kinds = await dependencies.connectionKindRegistry.listConnectionKinds(input.workspaceId);
  if (kinds instanceof WorkOsError) return kinds;
  const kind = kinds.find((candidate) => candidate.definition.kind === input.kind);
  if (kind === undefined) return new InvalidRequestError(`No installed package declares the connection kind "${input.kind}".`);

  return composeConnectionSecret(kind.definition, credential.fields);
};

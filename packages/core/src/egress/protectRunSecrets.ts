import { DEFAULT_SECRET_FILES, MAXIMUM_SECRET_LENGTH, MINIMUM_SECRET_LENGTH } from "@work-os/domain/egress/secretBoundary.constants";
import type { ProtectedSecret, SecretProtection } from "@work-os/domain/egress/SecretProtection";
import type { Run } from "@work-os/domain/runs/Run";
import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { CapabilityRegistry } from "../capabilities/CapabilityRegistry.ts";
import type { StoredConnection } from "../connections/Connection.ts";
import type { ConnectionStore } from "../connections/ConnectionStore.ts";
import type { SecretVault } from "../connections/SecretVault.ts";
import type { RandomSource } from "../system/RandomSource.ts";

type ProtectRunSecretsDependencies = {
  readonly capabilityRegistry: Pick<CapabilityRegistry, "listCapabilities">;
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
  readonly secretVault: Pick<SecretVault, "openSecret">;
  readonly randomSource: Pick<RandomSource, "createToken" | "hashToken">;
};

export type ProtectRunSecrets = (run: Run) => Promise<SecretProtection | WorkOsError>;

const isSecretSized = (value: string): boolean => value.length >= MINIMUM_SECRET_LENGTH && value.length <= MAXIMUM_SECRET_LENGTH;

const isRecord = (value: unknown): value is object => typeof value === "object" && value !== null;

/** The whole secret, each string field of a JSON secret, and each with its spaces removed (app passwords are shown spaced). */
const secretValues = (secret: string): readonly string[] => {
  const parsed = tryCatch((): unknown => JSON.parse(secret));
  const fields = isRecord(parsed) ? Object.values(parsed).filter((value): value is string => typeof value === "string") : [];
  const values = [secret, ...fields];
  return [...new Set([...values, ...values.map((value) => value.replaceAll(/\s+/gu, ""))])].filter(isSecretSized);
};

/**
 * The server-held credentials of the connections the run's capabilities use, as salted hashes for the egress gateway
 * (D67), with the environment's secret file names for the runner to add the project folder's own. Values never leave
 * the server; the salt is new for every run.
 */
export const createProtectRunSecrets = (dependencies: ProtectRunSecretsDependencies): ProtectRunSecrets => {
  return async (run) => {
    const [capabilities, connections] = await Promise.all([
      dependencies.capabilityRegistry.listCapabilities(run.workspaceId),
      dependencies.connectionStore.listConnections(run.workspaceId),
    ]);
    if (capabilities instanceof WorkOsError) return capabilities;
    if (connections instanceof WorkOsError) return connections;

    const kinds = new Set(capabilities.filter((capability) => run.spec.capabilities.includes(capability.id)).map((capability) => capability.connectionKind));
    const used = connections.filter((connection) => kinds.has(connection.kind));
    const salt = dependencies.randomSource.createToken();
    const secrets = await Promise.all(used.map(async (connection) => hashConnection(dependencies, connection, salt)));
    const failure = secrets.find((entry) => entry instanceof WorkOsError);
    if (failure !== undefined) return failure;

    return {
      salt,
      secrets: secrets.flatMap((entry) => (entry instanceof WorkOsError ? [] : entry)),
      secretFiles: run.spec.environment.secretFiles ?? DEFAULT_SECRET_FILES,
      inspectTls: run.spec.environment.inspectTls ?? false,
    };
  };
};

const hashConnection = async (dependencies: ProtectRunSecretsDependencies, connection: StoredConnection, salt: string): Promise<readonly ProtectedSecret[] | WorkOsError> => {
  const secret = await dependencies.secretVault.openSecret(connection.sealedSecret);
  if (secret instanceof WorkOsError) return secret;

  return secretValues(secret).map((value) => ({ hash: dependencies.randomSource.hashToken(`${salt}:${value}`), origin: `connection:${connection.kind}` }));
};

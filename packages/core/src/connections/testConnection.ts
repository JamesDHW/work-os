import type { ConnectionId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ConnectionKindRegistry } from "./ConnectionKindRegistry.ts";
import type { ConnectionStore } from "./ConnectionStore.ts";
import type { SecretVault } from "./SecretVault.ts";

export type ConnectionTestResult = {
  readonly isWorking: boolean;
  readonly message: string;
};

type TestConnectionDependencies = {
  readonly connectionStore: Pick<ConnectionStore, "listConnections">;
  readonly connectionKindRegistry: ConnectionKindRegistry;
  readonly secretVault: Pick<SecretVault, "openSecret">;
};

export type TestConnection = (workspaceId: WorkspaceId, connectionId: ConnectionId) => Promise<ConnectionTestResult | WorkOsError>;

/** Signs in to the service with the stored credential. A refusal is a result to show, not an error of the request. */
export const createTestConnection = (dependencies: TestConnectionDependencies): TestConnection => {
  return async (workspaceId, connectionId) => {
    const [connections, kinds] = await Promise.all([dependencies.connectionStore.listConnections(workspaceId), dependencies.connectionKindRegistry.listConnectionKinds(workspaceId)]);
    if (connections instanceof WorkOsError) return connections;
    if (kinds instanceof WorkOsError) return kinds;

    const connection = connections.find((candidate) => candidate.id === connectionId);
    if (connection === undefined) return new NotFoundError(`Connection ${connectionId} does not exist.`);
    const kind = kinds.find((candidate) => candidate.definition.kind === connection.kind);
    if (kind === undefined) return { isWorking: false, message: `No installed package can test ${connection.kind} connections.` };

    const secret = await dependencies.secretVault.openSecret(connection.sealedSecret);
    if (secret instanceof WorkOsError) return secret;
    const outcome = await kind.test(secret);
    return outcome instanceof WorkOsError ? { isWorking: false, message: outcome.message } : { isWorking: true, message: outcome };
  };
};

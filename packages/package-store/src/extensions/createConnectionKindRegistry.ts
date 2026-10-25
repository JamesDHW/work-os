import type { ConnectionKindImplementation, ConnectionKindRegistry } from "@work-os/core/connections/ConnectionKindRegistry";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { ConnectionKind } from "@work-os/sdk/defineConnectionKind";
import type { Extension } from "@work-os/sdk/defineExtension";
import type { HttpClient } from "@work-os/sdk/HostServices";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { resolvePackageChain } from "../manifest/resolvePackageChain.ts";
import { createHttpClient, type HttpRewrite } from "./createHttpClient.ts";
import { loadExtension } from "./loadExtension.ts";

export type ConnectionKindRegistryOptions = {
  readonly workspacesDirectory: string;
  readonly bundledDirectory: string;
  readonly installedDirectory: string;
  readonly httpRewrites: readonly HttpRewrite[];
};

export const createConnectionKindRegistry = (options: ConnectionKindRegistryOptions): ConnectionKindRegistry => {
  const http = createHttpClient(options.httpRewrites);

  return {
    listConnectionKinds: async (workspaceId) => {
      const chain = await resolvePackageChain({ workspaceDirectory: join(options.workspacesDirectory, workspaceId), bundledDirectory: options.bundledDirectory, installedDirectory: options.installedDirectory });
      if (chain instanceof WorkOsError) return chain;

      const extensions = await Promise.all(chain.sources.map(loadExtension));
      const failure = extensions.find((extension): extension is WorkOsError => extension instanceof WorkOsError);
      if (failure !== undefined) return failure;

      return extensions.flatMap(connectionKindsOf).map((kind) => adaptConnectionKind(kind, http));
    },
  };
};

const connectionKindsOf = (extension: Extension | null | WorkOsError): readonly ConnectionKind[] => {
  const isMissing = extension === null || extension instanceof WorkOsError;
  if (isMissing) return [];

  return extension.connectionKinds ?? [];
};

const adaptConnectionKind = (kind: ConnectionKind, http: HttpClient): ConnectionKindImplementation => ({
  definition: { kind: kind.kind, label: kind.label, help: kind.help, fields: kind.fields },
  test: async (secret) => {
    const result = await tryCatchAsync(() => kind.test({ secret, http }));
    if (result instanceof CapabilityError) return result;
    if (result instanceof WorkOsError) return new CapabilityError(`Testing the ${kind.label} connection failed: ${result.message}`, { cause: result });

    return result;
  },
});

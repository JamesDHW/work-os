import type { TriggerSourceImplementation, TriggerSourceRegistry } from "@work-os/core/triggers/TriggerSourceRegistry";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { TriggerSource } from "@work-os/sdk/defineTriggerSource";
import type { Extension } from "@work-os/sdk/defineExtension";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { join } from "path";

import { resolvePackageChain } from "../manifest/resolvePackageChain.ts";
import { createHttpClient, type HttpRewrite } from "./createHttpClient.ts";
import { loadExtension } from "./loadExtension.ts";

export type TriggerSourceRegistryOptions = {
  readonly workspacesDirectory: string;
  readonly bundledDirectory: string;
  readonly installedDirectory: string;
  readonly httpRewrites: readonly HttpRewrite[];
};

export const createTriggerSourceRegistry = (options: TriggerSourceRegistryOptions): TriggerSourceRegistry => {
  const http = createHttpClient(options.httpRewrites);

  return {
    listTriggerSources: async (workspaceId) => {
      const chain = await resolvePackageChain({ workspaceDirectory: join(options.workspacesDirectory, workspaceId), bundledDirectory: options.bundledDirectory, installedDirectory: options.installedDirectory });
      if (chain instanceof WorkOsError) return chain;

      const extensions = await Promise.all(chain.sources.map(loadExtension));
      const failure = extensions.find((extension): extension is WorkOsError => extension instanceof WorkOsError);
      if (failure !== undefined) return failure;

      return extensions.flatMap(triggerSourcesOf).map((source) => adaptTriggerSource(source, http));
    },
  };
};

const triggerSourcesOf = (extension: Extension | null | WorkOsError): readonly TriggerSource[] => {
  const isMissing = extension === null || extension instanceof WorkOsError;
  if (isMissing) return [];

  return extension.triggerSources ?? [];
};

const adaptTriggerSource = (source: TriggerSource, http: ReturnType<typeof createHttpClient>): TriggerSourceImplementation => ({
  definition: {
    id: source.id,
    connectionKind: source.connectionKind,
    description: source.description,
    signalKinds: source.signalKinds,
    intervalSeconds: source.intervalSeconds,
  },
  poll: async (input) => {
    const projects = input.projects.map((project) => ({ id: project.id, name: project.name, settings: project.settings }));
    const result = await tryCatchAsync(() => source.poll({ http, secret: input.secret, projects, state: input.state, now: input.now }));
    if (result instanceof CapabilityError) return result;
    if (result instanceof WorkOsError) return new CapabilityError(`The ${source.id} source failed: ${result.message}`, { cause: result });

    return result;
  },
});

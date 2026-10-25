import type { ExtensionCapability } from "./defineCapability.ts";
import type { TriggerSource } from "./defineTriggerSource.ts";

export type Extension = {
  readonly name: string;
  readonly capabilities: readonly ExtensionCapability[];
  readonly triggerSources?: readonly TriggerSource[];
};

export const defineExtension = (extension: Extension): Extension => extension;

import type { ExtensionCapability } from "./defineCapability.ts";
import type { ConnectionKind } from "./defineConnectionKind.ts";
import type { TriggerSource } from "./defineTriggerSource.ts";

export type Extension = {
  readonly name: string;
  readonly capabilities: readonly ExtensionCapability[];
  readonly triggerSources?: readonly TriggerSource[];
  readonly connectionKinds?: readonly ConnectionKind[];
};

export const defineExtension = (extension: Extension): Extension => extension;

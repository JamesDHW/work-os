import type { ModelReference } from "@work-os/domain/agents/ModelReference";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ObservedModelCall } from "../usage/recordModelUsage.ts";

export type TextCompletion = {
  readonly text: string;
  readonly call: ObservedModelCall;
};

/** One model call outside any conversation, for short bookkeeping steps such as a project summary. */
export type TextModel = {
  readonly complete: (input: { readonly model: ModelReference; readonly system: string; readonly prompt: string }) => Promise<TextCompletion | WorkOsError>;
};

import type { TriggerView } from "@work-os/core/triggers/listTriggerViews";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { TriggerWhen } from "@work-os/domain/triggers/Trigger";
import type { z } from "@hono/zod-openapi";
import type { SignalSchema, TriggerSchema, TriggerWhenSchema } from "@work-os/protocol/api/triggers.schema";

import { toOpaqueJson } from "../http/toOpaqueJson.ts";

type TriggerBody = z.output<typeof TriggerSchema>;
type SignalBody = z.output<typeof SignalSchema>;
type WhenBody = z.output<typeof TriggerWhenSchema>;

export const toWhenBody = (when: TriggerWhen): WhenBody => (when.kind === "schedule" ? when : { ...when, signalKinds: [...when.signalKinds], filters: [...when.filters] });

export const toTriggerBody = (view: TriggerView): TriggerBody => {
  const { workspaceId, when, ...trigger } = view.trigger;
  return { ...trigger, when: toWhenBody(when), description: view.description, nextFireAt: view.nextFireAt, firingCount: view.firingCount };
};

export const toSignalBody = (signal: Signal): SignalBody => {
  const { workspaceId, payload, ...rest } = signal;
  return { ...rest, payload: toOpaqueJson(payload) };
};

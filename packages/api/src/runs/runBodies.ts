import type { z } from "@hono/zod-openapi";
import type { RunDetail } from "@work-os/core/runs/getRunDetail";
import type { RunDetailSchema, RunSummarySchema } from "@work-os/protocol/api/runs.schema";
import type { Run } from "@work-os/domain/runs/Run";
import { MANUAL_TRIGGER } from "@work-os/domain/runs/RunTrigger.constants";

import { toOpaqueJson } from "../http/toOpaqueJson.ts";
import { formatModelReference } from "@work-os/domain/agents/formatModelReference";

export type RunSummaryBody = z.output<typeof RunSummarySchema>;
export type RunDetailBody = z.output<typeof RunDetailSchema>;

export const toRunSummaryBody = (run: Run, totalTokens = 0): RunSummaryBody => ({
  id: run.id,
  projectId: run.projectId,
  standardId: run.standardId,
  prompt: run.spec.prompt,
  trigger: run.spec.trigger ?? MANUAL_TRIGGER,
  state: run.state,
  summary: run.summary,
  totalTokens,
  createdAt: run.createdAt,
  updatedAt: run.updatedAt,
});

export const toRunDetailBody = (detail: RunDetail): RunDetailBody => ({
  run: toRunSummaryBody(detail.run),
  spec: toOpaqueJson(detail.run.spec),
  transcript: [...detail.transcript.entries],
  streamingText: detail.transcript.streamingText,
  changedFiles: [...(detail.run.outputs?.changedFiles ?? [])],
  diff: detail.run.outputs?.diff ?? null,
  capabilityCalls: detail.capabilityCalls.map((call) => ({ ...call, arguments: toOpaqueJson(call.arguments) })),
  capabilities: [...detail.capabilities],
  settings: { ...detail.transcript.settings, defaultModel: formatModelReference(detail.run.spec.agent.model), defaultThinkingLevel: detail.run.spec.agent.thinkingLevel },
});

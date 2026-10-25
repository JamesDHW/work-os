import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import type { ModelCall } from "@work-os/domain/models/ModelCall";
import { ProviderUsageSchema, RunParamsSchema, RunUsageSchema, UsageQuerySchema } from "@work-os/protocol/api/runs.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { DAY_MILLISECONDS } from "./usage.constants.ts";

const toCallBody = (call: ModelCall) => {
  const { workspaceId, runId, conversationId, ...body } = call;
  return body;
};

const sumCalls = (calls: readonly ModelCall[]) => ({
  calls: calls.length,
  inputTokens: calls.reduce((total, call) => total + call.inputTokens, 0),
  outputTokens: calls.reduce((total, call) => total + call.outputTokens, 0),
  cacheReadTokens: calls.reduce((total, call) => total + call.cacheReadTokens, 0),
  cacheWriteTokens: calls.reduce((total, call) => total + call.cacheWriteTokens, 0),
  cost: calls.reduce((total, call) => total + call.cost, 0),
});

export const registerUsageRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const runUsageRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/runs/{runId}/usage",
    request: { params: WorkspaceParamsSchema.extend(RunParamsSchema.shape) },
    responses: { 200: jsonResponse(RunUsageSchema, "Every model call of the run, oldest first, and their totals."), ...errorResponses },
  });
  app.openapi(runUsageRoute, async (context) => {
    const calls = await services.usage.usageStore.listRunCalls(context.req.valid("param").runId);
    if (calls instanceof WorkOsError) return respondWithError(context, calls);
    const ownCalls = calls.filter((call) => call.workspaceId === context.get("workspace").id);
    return context.json({ calls: ownCalls.map(toCallBody), totals: sumCalls(ownCalls) }, 200);
  });

  const providerUsageRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/usage/providers",
    request: { params: WorkspaceParamsSchema, query: UsageQuerySchema },
    responses: { 200: jsonResponse(z.array(ProviderUsageSchema), "Model usage per provider over the last days."), ...errorResponses },
  });
  app.openapi(providerUsageRoute, async (context) => {
    const since = new Date(Date.parse(services.clock.now()) - context.req.valid("query").days * DAY_MILLISECONDS).toISOString();
    const usage = await services.usage.usageStore.totalsByProvider(context.get("workspace").id, since);
    if (usage instanceof WorkOsError) return respondWithError(context, usage);
    return context.json([...usage], 200);
  });
};

import { createRoute, type OpenAPIHono } from "@hono/zod-openapi";
import { ChangeConversationSettingsRequestSchema } from "@work-os/protocol/api/conversations.schema";
import { RunParamsSchema } from "@work-os/protocol/api/runs.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

const changed = { 204: { description: "The next model calls use the choice; the transcript shows the change." } };

// D78: the composer's model and effort, per conversation. Null keeps the agent's own.
export const registerSettingsRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const homeRoute = createRoute({
    method: "put",
    path: "/api/w/{workspaceId}/home/settings",
    request: { params: WorkspaceParamsSchema, ...jsonBody(ChangeConversationSettingsRequestSchema) },
    responses: { ...changed, ...errorResponses },
  });
  app.openapi(homeRoute, async (context) => {
    const input = { workspaceId: context.get("workspace").id, userId: context.get("user").id, chosen: context.req.valid("json") };
    const result = await services.home.changeHomeSettings(input);
    if (result instanceof WorkOsError) return respondWithError(context, result);
    return context.body(null, 204);
  });

  const runRoute = createRoute({
    method: "put",
    path: "/api/w/{workspaceId}/runs/{runId}/settings",
    request: { params: WorkspaceParamsSchema.extend(RunParamsSchema.shape), ...jsonBody(ChangeConversationSettingsRequestSchema) },
    responses: { ...changed, ...errorResponses },
  });
  app.openapi(runRoute, async (context) => {
    const input = { workspaceId: context.get("workspace").id, runId: context.req.valid("param").runId, chosen: context.req.valid("json") };
    const result = await services.runs.changeRunSettings(input);
    if (result instanceof WorkOsError) return respondWithError(context, result);
    return context.body(null, 204);
  });
};

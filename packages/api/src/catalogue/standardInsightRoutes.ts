import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import { StandardSettingsSchema, StandardStatsSchema } from "@work-os/protocol/api/catalogue.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

// What the standards screens show beside the files: how each standard has done, and the workspace's size budget (D58).
export const registerStandardInsightRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const statsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/standard-stats",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(StandardStatsSchema), "Runs and accepted reviews per standard."), ...errorResponses },
  });
  app.openapi(statsRoute, async (context) => {
    const stats = await services.runs.runStore.listStandardStats(context.get("workspace").id);
    if (stats instanceof WorkOsError) return respondWithError(context, stats);
    return context.json([...stats], 200);
  });

  const settingsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/standard-settings",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(StandardSettingsSchema, "How standards are kept in this workspace."), ...errorResponses },
  });
  app.openapi(settingsRoute, async (context) => {
    const settings = await services.catalogue.workspacePackages.readStandardSettings(context.get("workspace").id);
    if (settings instanceof WorkOsError) return respondWithError(context, settings);
    return context.json(settings, 200);
  });
};

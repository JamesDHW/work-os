import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import { EnvironmentParamsSchema, EnvironmentRequestSchema, HostGroupsSchema } from "@work-os/protocol/api/catalogue.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

// D77: the host groups environments can allow, and each environment's request log for writing rules from it.
export const registerNetworkRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const groupsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/network-groups",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(HostGroupsSchema, "network.groups across the package chain; a later package's group of the same name wins."), ...errorResponses },
  });
  app.openapi(groupsRoute, async (context) => {
    const groups = await services.catalogue.workspacePackages.readHostGroups(context.get("workspace").id);
    if (groups instanceof WorkOsError) return respondWithError(context, groups);
    return context.json(Object.fromEntries(Object.entries(groups).map(([name, hosts]) => [name, [...hosts]])), 200);
  });

  const requestsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/environments/{environmentId}/requests",
    request: { params: WorkspaceParamsSchema.extend(EnvironmentParamsSchema.shape) },
    responses: { 200: jsonResponse(z.array(EnvironmentRequestSchema), "Blocked and masked requests of the environment's recent runs, newest first."), ...errorResponses },
  });
  app.openapi(requestsRoute, async (context) => {
    const requests = await services.catalogue.listEnvironmentRequests(context.get("workspace").id, context.req.valid("param").environmentId);
    if (requests instanceof WorkOsError) return respondWithError(context, requests);
    return context.json([...requests], 200);
  });
};

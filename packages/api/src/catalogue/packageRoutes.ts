import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import type { PackageSummary } from "@work-os/domain/packages/PackageSummary";
import { AddPackageRequestSchema, PackageSummarySchema } from "@work-os/protocol/api/packages.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

const toPackageBody = (summary: PackageSummary) => ({ ...summary, problems: [...summary.problems] });

// Settings → Packages (§5.14): the chain a workspace loads, and adding a package by folder or Git URL.
export const registerPackageRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const packages = services.catalogue.workspacePackages;

  const listPackagesRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/packages",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(PackageSummarySchema), "The workspace's package chain, lowest precedence first."), ...errorResponses },
  });
  app.openapi(listPackagesRoute, async (context) => {
    const summaries = await packages.listPackages(context.get("workspace").id);
    if (summaries instanceof WorkOsError) return respondWithError(context, summaries);
    return context.json(summaries.map(toPackageBody), 200);
  });

  const addPackageRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/packages",
    request: { params: WorkspaceParamsSchema, ...jsonBody(AddPackageRequestSchema) },
    responses: { 201: jsonResponse(PackageSummarySchema, "The added package, now in the workspace's extends."), ...errorResponses },
  });
  app.openapi(addPackageRoute, async (context) => {
    const added = await packages.addPackage(context.get("workspace").id, context.req.valid("json"));
    if (added instanceof WorkOsError) return respondWithError(context, added);
    return context.json(toPackageBody(added), 201);
  });
};

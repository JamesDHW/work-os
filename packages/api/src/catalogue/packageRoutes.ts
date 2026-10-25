import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import type { PackageSummary } from "@work-os/domain/packages/PackageSummary";
import { AddPackageRequestSchema, PackageNameParamsSchema, PackageSummarySchema } from "@work-os/protocol/api/packages.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

const toPackageBody = (summary: PackageSummary) => ({ ...summary, problems: [...summary.problems] });

// Settings → Packages (§5.14, D71): the chain a workspace loads; plugins are added by folder or Git URL, updated and removed.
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

  const packageParams = WorkspaceParamsSchema.extend(PackageNameParamsSchema.shape);
  const updatePackageRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/packages/{packageName}/update",
    request: { params: packageParams },
    responses: { 200: jsonResponse(PackageSummarySchema, "The plugin after a fast-forward pull; every workspace that extends it sees the change."), ...errorResponses },
  });
  app.openapi(updatePackageRoute, async (context) => {
    const updated = await packages.updatePackage(context.req.valid("param").packageName);
    if (updated instanceof WorkOsError) return respondWithError(context, updated);
    return context.json(toPackageBody(updated), 200);
  });

  const removePackageRoute = createRoute({
    method: "delete",
    path: "/api/w/{workspaceId}/packages/{packageName}",
    request: { params: packageParams },
    responses: { 204: { description: "The plugin is no longer in this workspace's extends; its folder stays for other workspaces." }, ...errorResponses },
  });
  app.openapi(removePackageRoute, async (context) => {
    const removed = await packages.removePackage(context.get("workspace").id, context.req.valid("param").packageName);
    if (removed instanceof WorkOsError) return respondWithError(context, removed);
    return context.body(null, 204);
  });
};

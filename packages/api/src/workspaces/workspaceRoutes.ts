import { createRoute, type OpenAPIHono } from "@hono/zod-openapi";
import { CreateWorkspaceRequestSchema, RenameWorkspaceRequestSchema, WorkspaceParamsSchema, WorkspaceSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { createRequireUser } from "../middleware/requireUser.ts";
import { createRequireWorkspace } from "../middleware/requireWorkspace.ts";

// D76: workspaces are created and renamed in the app. Deleting one is not built.
export const registerWorkspaceRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const requireUser = createRequireUser(services);
  const requireWorkspace = createRequireWorkspace(services);

  const createWorkspaceRoute = createRoute({
    method: "post",
    path: "/api/workspaces",
    middleware: [requireUser] as const,
    request: jsonBody(CreateWorkspaceRequestSchema),
    responses: { 201: jsonResponse(WorkspaceSchema, "The new workspace, with its own package; the person is its owner."), ...errorResponses },
  });
  app.openapi(createWorkspaceRoute, async (context) => {
    const { name, fromWorkspaceId } = context.req.valid("json");
    const created = await services.workspaces.createWorkspace({ userId: context.get("user").id, name: name.trim(), fromWorkspaceId: fromWorkspaceId ?? null });
    if (created instanceof WorkOsError) return respondWithError(context, created);
    return context.json(created, 201);
  });

  const renameWorkspaceRoute = createRoute({
    method: "patch",
    path: "/api/workspaces/{workspaceId}",
    middleware: [requireUser, requireWorkspace] as const,
    request: { params: WorkspaceParamsSchema, ...jsonBody(RenameWorkspaceRequestSchema) },
    responses: { 200: jsonResponse(WorkspaceSchema, "The workspace with its new name."), ...errorResponses },
  });
  app.openapi(renameWorkspaceRoute, async (context) => {
    const workspace = context.get("workspace");
    const name = context.req.valid("json").name.trim();
    const renamed = await services.workspaces.renameWorkspace(workspace.id, name);
    if (renamed instanceof WorkOsError) return respondWithError(context, renamed);
    return context.json({ ...workspace, name }, 200);
  });
};

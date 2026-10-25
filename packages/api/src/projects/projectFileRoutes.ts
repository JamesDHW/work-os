import { createRoute, type OpenAPIHono } from "@hono/zod-openapi";
import { ProjectFileTextSchema, ProjectParamsSchema } from "@work-os/protocol/api/projects.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

// D74: a project's PROJECT.md as text, for the project page's raw tab. Saving validates it and commits it.
export const registerProjectFileRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const params = WorkspaceParamsSchema.extend(ProjectParamsSchema.shape);

  const readRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/projects/{projectId}/file",
    request: { params },
    responses: { 200: jsonResponse(ProjectFileTextSchema, "The project's PROJECT.md as written."), ...errorResponses },
  });
  app.openapi(readRoute, async (context) => {
    const text = await services.projects.projectFileStore.readProjectFileText(context.get("workspace").id, context.req.valid("param").projectId);
    if (text instanceof WorkOsError) return respondWithError(context, text);
    return context.json({ text }, 200);
  });

  const saveRoute = createRoute({
    method: "put",
    path: "/api/w/{workspaceId}/projects/{projectId}/file",
    request: { params, ...jsonBody(ProjectFileTextSchema) },
    responses: { 200: jsonResponse(ProjectFileTextSchema, "The saved file; refused when its frontmatter does not validate."), ...errorResponses },
  });
  app.openapi(saveRoute, async (context) => {
    const { text } = context.req.valid("json");
    const saved = await services.projects.projectFileStore.saveProjectFileText(context.get("workspace").id, context.req.valid("param").projectId, text);
    if (saved instanceof WorkOsError) return respondWithError(context, saved);
    return context.json({ text }, 200);
  });
};

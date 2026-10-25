import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import { toAgentId } from "@work-os/domain/identifiers/Identifiers";
import { AgentParamsSchema, AgentPresetSchema, EnvironmentParamsSchema, EnvironmentSchema, SaveEnvironmentRequestSchema, SkillSchema } from "@work-os/protocol/api/catalogue.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { toJsonObject } from "../http/toJsonObject.ts";
import { toAgentBody, toEnvironmentBody } from "./catalogueBodies.ts";

// The definitions people edit in the app besides standards (D46): agent presets, environments; skills are read here.
export const registerDefinitionRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const packages = services.catalogue.workspacePackages;

  const listSkillsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/skills",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(SkillSchema), "Skills an agent can load, with their SKILL.md."), ...errorResponses },
  });
  app.openapi(listSkillsRoute, async (context) => {
    const skills = await packages.listSkills(context.get("workspace").id);
    if (skills instanceof WorkOsError) return respondWithError(context, skills);
    return context.json([...skills], 200);
  });

  const saveAgentRoute = createRoute({
    method: "put",
    path: "/api/w/{workspaceId}/agents/{agentId}",
    request: { params: WorkspaceParamsSchema.extend(AgentParamsSchema.shape), ...jsonBody(AgentPresetSchema) },
    responses: { 200: jsonResponse(AgentPresetSchema, "The saved preset."), ...errorResponses },
  });
  app.openapi(saveAgentRoute, async (context) => {
    const agent = context.req.valid("json");
    if (agent.id !== context.req.valid("param").agentId) return respondWithError(context, new InvalidRequestError("The id in the body must match the path."));

    const saved = await packages.saveAgent(context.get("workspace").id, { ...agent, id: toAgentId(agent.id) });
    if (saved instanceof WorkOsError) return respondWithError(context, saved);
    return context.json(toAgentBody(saved), 200);
  });

  const saveEnvironmentRoute = createRoute({
    method: "put",
    path: "/api/w/{workspaceId}/environments/{environmentId}",
    request: { params: WorkspaceParamsSchema.extend(EnvironmentParamsSchema.shape), ...jsonBody(SaveEnvironmentRequestSchema) },
    responses: { 200: jsonResponse(EnvironmentSchema, "The saved environment, read back from its file."), ...errorResponses },
  });
  app.openapi(saveEnvironmentRoute, async (context) => {
    const devcontainer = toJsonObject(context.req.valid("json").devcontainer);
    if (devcontainer === null) return respondWithError(context, new InvalidRequestError("devcontainer must be a JSON object."));

    const workspaceId = context.get("workspace").id;
    const saved = await packages.saveEnvironment(workspaceId, context.req.valid("param").environmentId, devcontainer);
    if (saved instanceof WorkOsError) return respondWithError(context, saved);
    const hostGroups = await packages.readHostGroups(workspaceId);
    if (hostGroups instanceof WorkOsError) return respondWithError(context, hostGroups);
    return context.json(toEnvironmentBody(saved, hostGroups), 200);
  });
};

import { createRoute, type OpenAPIHono } from "@hono/zod-openapi";
import type { HomeTranscript } from "@work-os/core/home/getHomeTranscript";
import { HomeConversationSchema, SendHomeMessageRequestSchema } from "@work-os/protocol/api/home.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { toProjectId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { formatModelReference } from "@work-os/domain/agents/formatModelReference";

const toHomeBody = (transcript: HomeTranscript) => ({
  conversationId: transcript.conversationId,
  transcript: [...transcript.entries],
  streamingText: transcript.streamingText,
  settings: {
    ...transcript.settings,
    defaultModel: transcript.defaults === null ? null : formatModelReference(transcript.defaults.model),
    defaultThinkingLevel: transcript.defaults?.thinkingLevel ?? null,
  },
});

export const registerHomeRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const homeConversation = jsonResponse(HomeConversationSchema, "The workspace's Home conversation; empty until the first message.");

  const readRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/home",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: homeConversation, ...errorResponses },
  });
  app.openapi(readRoute, async (context) => {
    const transcript = await services.home.getHomeTranscript(context.get("workspace").id);
    if (transcript instanceof WorkOsError) return respondWithError(context, transcript);
    return context.json(toHomeBody(transcript), 200);
  });

  const messageRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/home/messages",
    request: { params: WorkspaceParamsSchema, ...jsonBody(SendHomeMessageRequestSchema) },
    responses: { 200: homeConversation, ...errorResponses },
  });
  app.openapi(messageRoute, async (context) => {
    const workspaceId = context.get("workspace").id;
    const { text, projectId } = context.req.valid("json");
    const sent = await services.home.sendHomeMessage({ workspaceId, userId: context.get("user").id, text, projectId: projectId === undefined ? undefined : toProjectId(projectId) });
    if (sent instanceof WorkOsError) return respondWithError(context, sent);

    const transcript = await services.home.getHomeTranscript(workspaceId);
    if (transcript instanceof WorkOsError) return respondWithError(context, transcript);
    return context.json(toHomeBody(transcript), 200);
  });
};

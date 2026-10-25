import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import {
  ConnectionKindSchema,
  ConnectionParamsSchema,
  ConnectionSchema,
  ConnectionTestResultSchema,
  CreateConnectionRequestSchema,
  SourceParamsSchema,
  SourceStatusSchema,
} from "@work-os/protocol/api/connections.schema";
import { OkResponseSchema } from "@work-os/protocol/api/identity.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";

export const registerConnectionRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const listRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/connections",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(ConnectionSchema), "Connections; secrets are never returned."), ...errorResponses },
  });
  app.openapi(listRoute, async (context) => {
    const connections = await services.connections.connectionStore.listConnections(context.get("workspace").id);
    if (connections instanceof WorkOsError) return respondWithError(context, connections);
    return context.json(connections.map(({ sealedSecret, ...connection }) => connection), 200);
  });

  const createConnectionRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/connections",
    request: { params: WorkspaceParamsSchema, ...jsonBody(CreateConnectionRequestSchema) },
    responses: { 200: jsonResponse(ConnectionSchema, "The new connection."), ...errorResponses },
  });
  app.openapi(createConnectionRoute, async (context) => {
    const { kind, label, secret, fields } = context.req.valid("json");
    const credential = secret === undefined ? { kind: "fields" as const, fields: fields ?? {} } : { kind: "secret" as const, secret };
    const connection = await services.connections.createConnection({ kind, label, credential, workspaceId: context.get("workspace").id });
    if (connection instanceof WorkOsError) return respondWithError(context, connection);
    return context.json(connection, 200);
  });

  const deleteRoute = createRoute({
    method: "delete",
    path: "/api/w/{workspaceId}/connections/{connectionId}",
    request: { params: WorkspaceParamsSchema.extend(ConnectionParamsSchema.shape) },
    responses: { 200: jsonResponse(OkResponseSchema, "The connection is deleted."), ...errorResponses },
  });
  app.openapi(deleteRoute, async (context) => {
    const deleted = await services.connections.connectionStore.deleteConnection(context.get("workspace").id, context.req.valid("param").connectionId);
    if (deleted instanceof WorkOsError) return respondWithError(context, deleted);
    return context.json({ ok: true } as const, 200);
  });

  const kindsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/connection-kinds",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(ConnectionKindSchema), "The kinds of connection the workspace's packages use, with how each one's sources last polled."), ...errorResponses },
  });
  app.openapi(kindsRoute, async (context) => {
    const workspaceId = context.get("workspace").id;
    const [kinds, statuses] = await Promise.all([services.connections.connectionKindRegistry.listConnectionKinds(workspaceId), services.triggers.listSourceStatuses(workspaceId)]);
    if (kinds instanceof WorkOsError) return respondWithError(context, kinds);
    if (statuses instanceof WorkOsError) return respondWithError(context, statuses);
    const toBody = ({ definition }: (typeof kinds)[number]) => ({
      ...definition,
      fields: [...definition.fields],
      sources: statuses.filter((status) => status.connectionKind === definition.kind),
    });
    return context.json(kinds.map(toBody), 200);
  });

  const testRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/connections/{connectionId}/test",
    request: { params: WorkspaceParamsSchema.extend(ConnectionParamsSchema.shape) },
    responses: { 200: jsonResponse(ConnectionTestResultSchema, "Whether the service accepted the credential, and what it said."), ...errorResponses },
  });
  app.openapi(testRoute, async (context) => {
    const result = await services.connections.testConnection(context.get("workspace").id, context.req.valid("param").connectionId);
    if (result instanceof WorkOsError) return respondWithError(context, result);
    return context.json(result, 200);
  });

  const pollRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/trigger-sources/{sourceId}/poll",
    request: { params: WorkspaceParamsSchema.extend(SourceParamsSchema.shape) },
    responses: { 200: jsonResponse(SourceStatusSchema, "How the poll went."), ...errorResponses },
  });
  app.openapi(pollRoute, async (context) => {
    const workspaceId = context.get("workspace").id;
    const { sourceId } = context.req.valid("param");
    const status = await services.triggers.pollSourceNow(workspaceId, sourceId, new Date().toISOString());
    if (status instanceof WorkOsError) return respondWithError(context, status);
    const sources = await services.triggers.triggerSourceRegistry.listTriggerSources(workspaceId);
    const connectionKind = sources instanceof WorkOsError ? "" : (sources.find((source) => source.definition.id === sourceId)?.definition.connectionKind ?? "");
    return context.json({ ...status, connectionKind }, 200);
  });
};

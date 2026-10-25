import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import { toTriggerView } from "@work-os/core/triggers/listTriggerViews";
import {
  AgendaEntrySchema,
  AgendaQuerySchema,
  CreateTriggerRequestSchema,
  PreviewTriggerRequestSchema,
  SignalListQuerySchema,
  SignalSchema,
  TriggerFiringSchema,
  TriggerParamsSchema,
  TriggerPreviewSchema,
  TriggerSchema,
  TriggerSourceSchema,
  UnroutedOriginSchema,
  UpdateTriggerRequestSchema,
} from "@work-os/protocol/api/triggers.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonBody, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { toSignalBody, toTriggerBody } from "./triggerBodies.ts";
import { SIGNAL_LIST_LIMIT } from "./triggers.constants.ts";

export const registerTriggerRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const triggerParams = WorkspaceParamsSchema.extend(TriggerParamsSchema.shape);
  const oneTrigger = jsonResponse(TriggerSchema, "The trigger.");

  const listRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/triggers",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(TriggerSchema), "The workspace's triggers, by name."), ...errorResponses },
  });
  app.openapi(listRoute, async (context) => {
    const views = await services.triggers.listTriggerViews(context.get("workspace").id);
    if (views instanceof WorkOsError) return respondWithError(context, views);
    return context.json(views.map(toTriggerBody), 200);
  });

  const createTriggerRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/triggers",
    request: { params: WorkspaceParamsSchema, ...jsonBody(CreateTriggerRequestSchema) },
    responses: { 200: oneTrigger, ...errorResponses },
  });
  app.openapi(createTriggerRoute, async (context) => {
    const trigger = await services.triggers.createTrigger({ ...context.req.valid("json"), workspaceId: context.get("workspace").id, userId: context.get("user").id });
    if (trigger instanceof WorkOsError) return respondWithError(context, trigger);
    return context.json(toTriggerBody(toTriggerView(trigger, [])), 200);
  });

  const updateRoute = createRoute({
    method: "patch",
    path: "/api/w/{workspaceId}/triggers/{triggerId}",
    request: { params: triggerParams, ...jsonBody(UpdateTriggerRequestSchema) },
    responses: { 200: oneTrigger, ...errorResponses },
  });
  app.openapi(updateRoute, async (context) => {
    const input = { workspaceId: context.get("workspace").id, triggerId: context.req.valid("param").triggerId, change: context.req.valid("json") };
    const trigger = await services.triggers.updateTrigger(input);
    if (trigger instanceof WorkOsError) return respondWithError(context, trigger);
    return context.json(toTriggerBody(toTriggerView(trigger, [])), 200);
  });

  const deleteRoute = createRoute({
    method: "delete",
    path: "/api/w/{workspaceId}/triggers/{triggerId}",
    request: { params: triggerParams },
    responses: { 204: { description: "Deleted." }, ...errorResponses },
  });
  app.openapi(deleteRoute, async (context) => {
    const deleted = await services.triggers.deleteTrigger(context.get("workspace").id, context.req.valid("param").triggerId);
    if (deleted instanceof WorkOsError) return respondWithError(context, deleted);
    return context.body(null, 204);
  });

  const fireRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/triggers/{triggerId}/fire",
    request: { params: triggerParams },
    responses: { 200: jsonResponse(TriggerFiringSchema, "What firing did: a run, an FYI item, or why neither."), ...errorResponses },
  });
  app.openapi(fireRoute, async (context) => {
    const firing = await services.triggers.fireTriggerNow(context.get("workspace").id, context.req.valid("param").triggerId);
    if (firing instanceof WorkOsError) return respondWithError(context, firing);
    return context.json(firing, 200);
  });

  const firingsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/triggers/{triggerId}/firings",
    request: { params: triggerParams },
    responses: { 200: jsonResponse(z.array(TriggerFiringSchema), "Recent firings, newest first."), ...errorResponses },
  });
  app.openapi(firingsRoute, async (context) => {
    const { triggerId } = context.req.valid("param");
    const trigger = await services.triggers.triggerStore.findTrigger(context.get("workspace").id, triggerId);
    if (trigger instanceof WorkOsError) return respondWithError(context, trigger);
    const firings = await services.triggers.triggerStore.listFirings(triggerId, SIGNAL_LIST_LIMIT);
    if (firings instanceof WorkOsError) return respondWithError(context, firings);
    return context.json([...firings], 200);
  });

  const previewRoute = createRoute({
    method: "post",
    path: "/api/w/{workspaceId}/triggers/preview",
    request: { params: WorkspaceParamsSchema, ...jsonBody(PreviewTriggerRequestSchema) },
    responses: { 200: jsonResponse(TriggerPreviewSchema, "When it would fire and the prompt it would send."), ...errorResponses },
  });
  app.openapi(previewRoute, async (context) => {
    const preview = await services.triggers.previewTrigger({ ...context.req.valid("json"), workspaceId: context.get("workspace").id });
    if (preview instanceof WorkOsError) return respondWithError(context, preview);
    return context.json({ ...preview, nextFireTimes: [...preview.nextFireTimes], matchingSignals: [...preview.matchingSignals] }, 200);
  });

  const sourcesRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/trigger-sources",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(TriggerSourceSchema), "Trigger sources the workspace's packages provide."), ...errorResponses },
  });
  app.openapi(sourcesRoute, async (context) => {
    const sources = await services.triggers.triggerSourceRegistry.listTriggerSources(context.get("workspace").id);
    if (sources instanceof WorkOsError) return respondWithError(context, sources);
    return context.json(sources.map((source) => ({ ...source.definition, signalKinds: [...source.definition.signalKinds] })), 200);
  });

  const signalsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/signals",
    request: { params: WorkspaceParamsSchema, query: SignalListQuerySchema },
    responses: { 200: jsonResponse(z.array(SignalSchema), "Recent signals, newest first."), ...errorResponses },
  });
  app.openapi(signalsRoute, async (context) => {
    const filter = { source: context.req.valid("query").source, limit: SIGNAL_LIST_LIMIT };
    const signals = await services.triggers.signalStore.listSignals(context.get("workspace").id, filter);
    if (signals instanceof WorkOsError) return respondWithError(context, signals);
    return context.json(signals.map(toSignalBody), 200);
  });

  const agendaRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/agenda",
    request: { params: WorkspaceParamsSchema, query: AgendaQuerySchema },
    responses: { 200: jsonResponse(z.array(AgendaEntrySchema), "What the sources know is coming up between from and to (calendar events), in start order."), ...errorResponses },
  });
  app.openapi(agendaRoute, async (context) => {
    const entries = await services.triggers.listAgenda(context.get("workspace").id, context.req.valid("query"));
    if (entries instanceof WorkOsError) return respondWithError(context, entries);
    return context.json([...entries], 200);
  });

  const unroutedRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/signals/unrouted",
    request: { params: WorkspaceParamsSchema },
    responses: { 200: jsonResponse(z.array(UnroutedOriginSchema), "Origins of recent signals that no project claims (D66)."), ...errorResponses },
  });
  app.openapi(unroutedRoute, async (context) => {
    const origins = await services.triggers.listUnroutedOrigins(context.get("workspace").id);
    if (origins instanceof WorkOsError) return respondWithError(context, origins);
    return context.json([...origins], 200);
  });
};

import { createRoute, z, type OpenAPIHono } from "@hono/zod-openapi";
import type { Observation } from "@work-os/domain/observations/Observation";
import type { KnowledgeNote } from "@work-os/domain/projects/ProjectKnowledge";
import { ObservationListQuerySchema, ObservationSchema } from "@work-os/protocol/api/observations.schema";
import { ProjectKnowledgeSchema, ProjectParamsSchema } from "@work-os/protocol/api/projects.schema";
import { WorkspaceParamsSchema } from "@work-os/protocol/api/workspaces.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { errorResponses, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { toOpaqueJson } from "../http/toOpaqueJson.ts";

const toNoteBody = (note: KnowledgeNote) => ({ ...note, sources: [...note.sources] });

const toObservationBody = (observation: Observation) => {
  const { workspaceId, ...body } = observation;
  return { ...body, detail: toOpaqueJson(body.detail), source: toOpaqueJson(body.source) };
};

// What work-os has learnt: each project's summary and notes (D56), and the observations improvement cites (D57).
export const registerKnowledgeRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const knowledgeRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/projects/{projectId}/knowledge",
    request: { params: WorkspaceParamsSchema.extend(ProjectParamsSchema.shape) },
    responses: { 200: jsonResponse(ProjectKnowledgeSchema, "The project's summary and notes, with their sources."), ...errorResponses },
  });
  app.openapi(knowledgeRoute, async (context) => {
    const workspaceId = context.get("workspace").id;
    const { projectId } = context.req.valid("param");
    const project = await services.projects.projectStore.findProject(workspaceId, projectId);
    if (project instanceof WorkOsError) return respondWithError(context, project);
    const knowledge = await services.projects.projectKnowledgeStore.readProjectKnowledge(workspaceId, projectId);
    if (knowledge instanceof WorkOsError) return respondWithError(context, knowledge);
    return context.json({ summary: knowledge.summary === null ? null : toNoteBody(knowledge.summary), notes: knowledge.notes.map(toNoteBody) }, 200);
  });

  const observationsRoute = createRoute({
    method: "get",
    path: "/api/w/{workspaceId}/observations",
    request: { params: WorkspaceParamsSchema, query: ObservationListQuerySchema },
    responses: { 200: jsonResponse(z.array(ObservationSchema), "Observations, newest first."), ...errorResponses },
  });
  app.openapi(observationsRoute, async (context) => {
    const observations = await services.observations.observationStore.listObservations(context.get("workspace").id, context.req.valid("query"));
    if (observations instanceof WorkOsError) return respondWithError(context, observations);
    return context.json(observations.map(toObservationBody), 200);
  });
};

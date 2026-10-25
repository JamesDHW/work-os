import { createRoute, type OpenAPIHono } from "@hono/zod-openapi";
import type { SpeechModelStatus } from "@work-os/core/speech/SpeechModel";
import { SpeechStatusSchema } from "@work-os/protocol/api/speech.schema";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { bodyLimit } from "hono/body-limit";
import { streamSSE } from "hono/streaming";

import type { ApiEnv } from "../ApiEnv.ts";
import type { ApiServices } from "../ApiServices.ts";
import { writeEvent } from "../events/writeEvent.ts";
import { errorResponses, jsonResponse } from "../http/errorResponses.ts";
import { respondWithError } from "../http/respondWithError.ts";
import { createRequireUser } from "../middleware/requireUser.ts";
import { MAX_RECORDING_BYTES } from "./speech.constants.ts";

const toStatusBody = (status: SpeechModelStatus) => ({ ...status, missingFiles: [...status.missingFiles] });

// D78: speech is server-wide, like model providers: the model sits in the server's data folder.
export const registerSpeechRoutes = (app: OpenAPIHono<ApiEnv>, services: ApiServices): void => {
  const requireUser = createRequireUser(services);

  const statusRoute = createRoute({
    method: "get",
    path: "/api/speech",
    middleware: [requireUser] as const,
    responses: { 200: jsonResponse(SpeechStatusSchema, "Whether the speech model is here, and any fetch of it."), ...errorResponses },
  });
  app.openapi(statusRoute, async (context) => context.json(toStatusBody(await services.speech.speechModel.readStatus()), 200));

  const fetchRoute = createRoute({
    method: "post",
    path: "/api/speech/fetch",
    middleware: [requireUser] as const,
    responses: { 202: jsonResponse(SpeechStatusSchema, "The fetch has started (or was already running) over the server's own network."), ...errorResponses },
  });
  app.openapi(fetchRoute, async (context) => {
    services.speech.speechModel.startFetch();
    return context.json(toStatusBody(await services.speech.speechModel.readStatus()), 202);
  });

  // A WAV recording (multipart field "audio") in; "partial" events with the text so far, then "final" or "failed".
  // Server-sent events do not fit the OpenAPI document, so this route is outside it, like the workspace event stream.
  app.post("/api/speech/transcribe", requireUser, bodyLimit({ maxSize: MAX_RECORDING_BYTES }), async (context) => {
    const form = await context.req.parseBody();
    const audio = form["audio"];
    if (!(audio instanceof File)) return respondWithError(context, new InvalidRequestError("Send the recording as the multipart field audio."));
    const wav = new Uint8Array(await audio.arrayBuffer());

    return streamSSE(context, async (stream) => {
      const transcript = await services.speech.transcribeSpeech(wav, (text) => void writeEvent(stream, "partial", { text }));
      if (transcript instanceof WorkOsError) {
        await writeEvent(stream, "failed", { message: transcript.message });
        return;
      }
      await writeEvent(stream, "final", transcript);
    });
  });
};

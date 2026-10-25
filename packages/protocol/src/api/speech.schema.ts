import { z } from "zod";

export const SpeechFetchStateSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("idle") }),
  z.object({ status: z.literal("fetching"), file: z.string(), receivedBytes: z.number().int() }),
  z.object({ status: z.literal("failed"), message: z.string() }),
]);

/** D78: whether the on-device speech model is on this server, and how a fetch of it is going. */
export const SpeechStatusSchema = z
  .object({
    model: z.string(),
    directory: z.string(),
    isReady: z.boolean(),
    missingFiles: z.array(z.string()),
    fetch: SpeechFetchStateSchema,
  })
  .meta({ id: "SpeechStatus" });

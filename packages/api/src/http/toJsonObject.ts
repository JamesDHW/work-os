import type { JsonObject } from "@work-os/domain/json/Json";
import { JsonObjectSchema } from "@work-os/protocol/common/json.schema";

/** An opaque JSON body as the domain's JSON type, or null when it holds something JSON cannot (it never does off the wire). */
export const toJsonObject = (value: Readonly<Record<string, unknown>>): JsonObject | null => {
  const parsed = JsonObjectSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

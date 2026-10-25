import type { JsonObject, JsonValue } from "../json/Json.ts";

export type Correction = {
  readonly field: string;
  readonly before: JsonValue;
  readonly after: JsonValue;
};

const isSame = (left: JsonValue | undefined, right: JsonValue | undefined): boolean => JSON.stringify(left) === JSON.stringify(right);

/** The fields a person changed when approving a proposed call: what the agent wrote, and what they made it. */
export const describeCorrections = (proposed: JsonObject, edited: JsonObject): readonly Correction[] =>
  Object.entries(edited).flatMap(([field, after]) => {
    const before = proposed[field];
    return isSame(before, after) ? [] : [{ field, before: before ?? null, after }];
  });

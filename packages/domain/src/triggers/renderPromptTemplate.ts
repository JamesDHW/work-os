import type { JsonObject, JsonValue } from "../json/Json.ts";
import type { Signal } from "./Signal.ts";
import { PLACEHOLDER_PATTERN } from "./triggers.constants.ts";

/**
 * Fills `{{signal.title}}`, `{{signal.url}}`, `{{signal.kind}}` and `{{signal.payload.<path>}}` from the signal, and
 * `{{trigger.name}}`. Unknown placeholders become empty; a schedule firing has no signal, so its signal fields are empty.
 */
export const renderPromptTemplate = (template: string, triggerName: string, signal: Signal | null): string =>
  template.replaceAll(PLACEHOLDER_PATTERN, (_placeholder, path: string) => readPlaceholder(path.split("."), triggerName, signal));

const readPlaceholder = (path: readonly string[], triggerName: string, signal: Signal | null): string => {
  const [scope = "", field = "", ...rest] = path;
  switch (scope) {
    case "trigger":
      return field === "name" ? triggerName : "";
    case "signal":
      return signal === null ? "" : readSignalField(signal, field, rest);
    default:
      return "";
  }
};

const readSignalField = (signal: Signal, field: string, rest: readonly string[]): string => {
  switch (field) {
    case "title":
      return signal.title;
    case "url":
      return signal.url ?? "";
    case "kind":
      return signal.kind;
    case "payload":
      return describeJson(readPath(signal.payload, rest));
    default:
      return "";
  }
};

const readPath = (value: JsonValue | undefined, path: readonly string[]): JsonValue | undefined => {
  const [head, ...rest] = path;
  if (head === undefined) return value;
  if (!isJsonObject(value)) return undefined;

  return readPath(value[head], rest);
};

const isJsonObject = (value: JsonValue | undefined): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

const describeJson = (value: JsonValue | undefined): string => {
  if (typeof value === "string") return value;
  if (value === undefined) return "";

  return value === null ? "" : JSON.stringify(value);
};

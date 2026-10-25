import type { JsonValue } from "../json/Json.ts";
import type { Signal } from "./Signal.ts";
import type { SignalFilterField } from "./SignalFilter.ts";

const isNumberOrFlag = (value: JsonValue | undefined): value is boolean | number => typeof value === "boolean" || typeof value === "number";

const toStrings = (value: JsonValue | undefined): readonly string[] => {
  if (typeof value === "string") return [value];
  if (isNumberOrFlag(value)) return [String(value)];
  if (Array.isArray(value)) return value.flatMap((entry: JsonValue) => toStrings(entry));

  return [];
};

const toFlag = (value: JsonValue | undefined): readonly string[] => [value === true ? "true" : "false"];

/**
 * The values a signal has for a filter field, read from its payload. `subject` falls back to the
 * signal's title and `from` to the payload's `author`; flags read as "false" when the source does not say.
 */
export const readSignalField = (signal: Signal, field: SignalFilterField): readonly string[] => {
  const { payload } = signal;
  switch (field) {
    case "repository":
    case "channel":
    case "labels":
      return toStrings(payload[field]);
    case "from": {
      const from = toStrings(payload["from"]);
      return from.length > 0 ? from : toStrings(payload["author"]);
    }
    case "subject": {
      const subject = toStrings(payload["subject"]);
      return subject.length > 0 ? subject : [signal.title];
    }
    case "isDirect":
    case "mentionsMe":
      return toFlag(payload[field]);
    default:
      return field satisfies never;
  }
};

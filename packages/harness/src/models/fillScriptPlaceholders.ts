import type { Message } from "@earendil-works/pi-ai";
import type { JsonObject, JsonValue } from "@work-os/domain/json/Json";

import { SCRIPT_PLACEHOLDER_PATTERN } from "../harness.constants.ts";
import { messageText } from "../runs/messageText.ts";
import type { ScriptedResponse } from "./ScriptedResponse.ts";

const firstGroup = (pattern: string, text: string): string => {
  const match = new RegExp(pattern, "u").exec(text);
  return match?.[1] ?? "";
};

const fillText = (text: string, lastResult: string): string => text.replaceAll(SCRIPT_PLACEHOLDER_PATTERN, (_placeholder, pattern: string) => firstGroup(pattern, lastResult));

const isJsonObject = (value: JsonValue): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

const fillValue = (value: JsonValue, lastResult: string): JsonValue => {
  if (typeof value === "string") return fillText(value, lastResult);
  if (Array.isArray(value)) return value.map((entry: JsonValue) => fillValue(entry, lastResult));
  if (isJsonObject(value)) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, fillValue(entry, lastResult)]));
  return value;
};

/** The response with its placeholders filled from the last tool result in the conversation (see SCRIPT_PLACEHOLDER_PATTERN). */
export const fillScriptPlaceholders = (response: ScriptedResponse, messages: readonly Message[]): ScriptedResponse => {
  const lastResultMessage = messages.findLast((message) => message.role === "toolResult");
  const lastResult = lastResultMessage === undefined ? "" : messageText(lastResultMessage);
  return { ...response, toolCalls: response.toolCalls.map((call) => ({ ...call, arguments: Object.fromEntries(Object.entries(call.arguments).map(([key, value]) => [key, fillValue(value, lastResult)])) })) };
};

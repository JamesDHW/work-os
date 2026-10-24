import type { JsonObject } from "@work-os/domain/json/Json";

export type ScriptedToolCall = {
  readonly name: string;
  readonly arguments: JsonObject;
};

export type ScriptedResponse = {
  readonly text: string;
  readonly toolCalls: readonly ScriptedToolCall[];
};

/** The responses for one turn: chosen when the turn's user message contains `match`, then played one per model call. */
export type ScriptedTurn = {
  readonly match: string;
  readonly responses: readonly ScriptedResponse[];
};

/**
 * A scripted model. `queue` plays responses in order across every conversation (the smoke test's form);
 * `turns` picks a script per user message, so several conversations can run side by side deterministically.
 */
export type ScriptedModel =
  | { readonly kind: "queue"; readonly responses: readonly ScriptedResponse[] }
  | { readonly kind: "turns"; readonly turns: readonly ScriptedTurn[]; readonly tokensPerSecond: number | undefined };

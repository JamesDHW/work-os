import type { EntryRecord } from "@earendil-works/pi-durable";
import type { ObservedModelCall } from "@work-os/core/usage/recordModelUsage";

/** Each assistant message in the conversation is one completed model call; its id is stable, so recording twice is harmless. */
export const toModelCalls = (entries: readonly EntryRecord[]): readonly ObservedModelCall[] =>
  entries.flatMap((entry) =>
    (entry.model ?? []).flatMap((message, index): readonly ObservedModelCall[] => {
      if (message.role !== "assistant") return [];

      const { usage } = message;
      return [
        {
          id: `${entry.id}:${index}`,
          provider: message.provider,
          model: message.model,
          inputTokens: usage.input,
          outputTokens: usage.output,
          cacheReadTokens: usage.cacheRead,
          cacheWriteTokens: usage.cacheWrite,
          cost: usage.cost.total,
          calledAt: new Date(message.timestamp).toISOString(),
        },
      ];
    }),
  );

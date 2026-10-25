import type { EntryRecord } from "@earendil-works/pi-durable";
import type { ObservedModelCall } from "@work-os/core/usage/recordModelUsage";
import type { ThinkingLevel } from "@work-os/domain/agents/AgentPreset";

import { readSettingsEntry } from "./readSettingsEntries.ts";

/**
 * Each assistant message in the conversation is one completed model call; its id is stable, so recording twice is
 * harmless. Each call carries the thinking level in effect (D78): the one the agent has now, or before the first
 * composer change, what that change replaced; after a change, what it set.
 */
export const toModelCalls = (entries: readonly EntryRecord[], currentThinkingLevel: ThinkingLevel | null): readonly ObservedModelCall[] => {
  const changes = entries.map(readSettingsEntry);
  const firstChange = changes.find((settings) => settings !== null);
  const initial = firstChange === undefined ? currentThinkingLevel : firstChange.fromThinkingLevel;

  return entries.flatMap((entry, position) => {
    const lastChange = changes.slice(0, position).findLast((settings) => settings !== null);
    const thinkingLevel = lastChange === undefined ? initial : lastChange.toThinkingLevel;
    return (entry.model ?? []).flatMap((message, index): readonly ObservedModelCall[] => {
      if (message.role !== "assistant") return [];

      const { usage } = message;
      return [
        {
          id: `${entry.id}:${index}`,
          provider: message.provider,
          model: message.model,
          thinkingLevel,
          inputTokens: usage.input,
          outputTokens: usage.output,
          cacheReadTokens: usage.cacheRead,
          cacheWriteTokens: usage.cacheWrite,
          cost: usage.cost.total,
          calledAt: new Date(message.timestamp).toISOString(),
        },
      ];
    });
  });
};

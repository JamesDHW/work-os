import type { ThinkingLevel } from "../agents/AgentPreset.ts";
import type { RunId, WorkspaceId } from "../identifiers/Identifiers.ts";

/** One completed model call and what it used (D60). Cost is pi-ai's estimate from the model's price table; 0 when unknown. */
export type ModelCall = {
  readonly id: string;
  readonly workspaceId: WorkspaceId;
  readonly runId: RunId | null;
  readonly conversationId: string;
  readonly provider: string;
  readonly model: string;
  /** The thinking level the call ran with (D78); null for calls recorded before 2026-10-25. */
  readonly thinkingLevel: ThinkingLevel | null;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cacheReadTokens: number;
  readonly cacheWriteTokens: number;
  readonly cost: number;
  readonly calledAt: string;
};

export type UsageTotals = {
  readonly calls: number;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cacheReadTokens: number;
  readonly cacheWriteTokens: number;
  readonly cost: number;
};

import type { ChosenSettings } from "@work-os/domain/conversations/ConversationSettings";

/** "setting": a change of model or effort in the composer (D78), shown as a chip. */
export type TranscriptRole = "user" | "assistant" | "tool" | "setting";

export type TranscriptEntry = {
  readonly id: string;
  readonly role: TranscriptRole;
  readonly text: string;
  readonly toolName: string | null;
  readonly isError: boolean;
};

export type RunTranscript = {
  readonly entries: readonly TranscriptEntry[];
  readonly streamingText: string | null;
  /** The latest choice in the composer; both null until the person changes one. */
  readonly settings: ChosenSettings;
};

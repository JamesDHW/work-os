import type { FC } from "react";

import type { TranscriptEntry } from "#web/api/apiTypes.ts";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SettingChips } from "./SettingChips.tsx";
import { Markdown } from "#web/ui/Markdown/Markdown.tsx";
import { entryRecipe, scrollContainer, streamingCursor, toolName, toolOutput, toolPreview, toolSummary, transcript } from "./Transcript.css.ts";
import { useTranscript } from "./Transcript.hook.ts";
import { toToolPreview } from "./toToolPreview.ts";

export type TranscriptProps = {
  readonly entries: readonly TranscriptEntry[];
  readonly streamingText: string | null;
  readonly isWorking: boolean;
  /** Shown before anything has been said. */
  readonly emptyText?: string;
};

export const Transcript: FC<TranscriptProps> = ({ entries, streamingText, isWorking, emptyText }) => {
  const model = useTranscript(entries.length + (streamingText?.length ?? 0));
  const isEmpty = entries.length === 0 && streamingText === null;
  if (isEmpty) return <EmptyState>{isWorking ? "The agent is starting…" : (emptyText ?? "The agent has not said anything yet.")}</EmptyState>;

  return (
    <div ref={model.scrollRef} className={scrollContainer} onScroll={model.handleScroll} data-testid="transcript">
      <ol className={transcript}>
        {entries.map((entry) => (
          <li key={entry.id} className={entryRecipe({ role: entry.role, isError: entry.isError })}>
            <TranscriptText entry={entry} />
          </li>
        ))}
        {streamingText === null ? null : (
          <li className={entryRecipe({ role: "assistant", isError: false })}>
            <Markdown text={streamingText} />
            <span className={streamingCursor} aria-hidden />
          </li>
        )}
      </ol>
    </div>
  );
};

type TranscriptTextProps = {
  readonly entry: TranscriptEntry;
};

const TranscriptText: FC<TranscriptTextProps> = ({ entry }) => {
  if (entry.role === "setting") return <SettingChips text={entry.text} />;
  if (entry.role !== "tool") return <Markdown text={entry.text} />;

  return (
    <details>
      <summary className={toolSummary}>
        <Icon name={entry.isError ? "alert" : "terminal"} size="small" />
        <span className={toolName}>{entry.toolName ?? "tool"}</span>
        <span className={toolPreview}>{toToolPreview(entry.text)}</span>
      </summary>
      <pre className={toolOutput}>{entry.text}</pre>
    </details>
  );
};

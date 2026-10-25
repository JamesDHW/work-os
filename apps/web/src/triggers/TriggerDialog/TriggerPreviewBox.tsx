import type { FC } from "react";

import type { TriggerPreview } from "../../api/apiTypes.ts";
import { PREVIEW_MATCH_LIMIT } from "../triggers.constants.ts";
import { matchList, previewBox, previewLabel, previewPrompt, problemText } from "./TriggerDialog.css.ts";

export type TriggerPreviewBoxProps = {
  readonly preview: TriggerPreview | null;
  /** Event triggers also show which recent signals they would have fired on. */
  readonly isEvent: boolean;
};

const formatTime = (time: string): string => new Date(time).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** When it would fire, and the prompt it would send (from the last matching signal, for an event trigger). */
export const TriggerPreviewBox: FC<TriggerPreviewBoxProps> = ({ preview, isEvent }) => {
  if (preview === null) return null;

  return (
    <div className={previewBox} aria-label="Preview">
      <strong>{preview.description}</strong>
      {preview.problem === null ? null : <span className={problemText}>{preview.problem}</span>}
      {preview.nextFireTimes.length === 0 ? null : <span className={previewLabel}>Next: {preview.nextFireTimes.map(formatTime).join(" · ")}</span>}
      {isEvent ? <EventMatches preview={preview} /> : null}
      <span className={previewLabel}>Prompt</span>
      <pre className={previewPrompt}>{preview.prompt.length === 0 ? "(empty)" : preview.prompt}</pre>
    </div>
  );
};

/** Which of the source's last 50 signals the kinds and filters would have fired on. */
const EventMatches: FC<{ readonly preview: TriggerPreview }> = ({ preview }) => {
  const { matchingSignals, checkedSignalCount } = preview;

  return (
    <>
      <span className={previewLabel}>
        Matches {matchingSignals.length} of the last {checkedSignalCount} signals
      </span>
      {matchingSignals.length === 0 ? null : (
        <ul className={matchList} aria-label="Matching signals">
          {matchingSignals.slice(0, PREVIEW_MATCH_LIMIT).map((signal) => (
            <li key={signal.id}>
              {signal.title} <span className={previewLabel}>{signal.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

import type { FC } from "react";

import type { TriggerPreview } from "../../api/apiTypes.ts";
import { previewBox, previewLabel, previewPrompt, problemText } from "./TriggerDialog.css.ts";

export type TriggerPreviewBoxProps = {
  readonly preview: TriggerPreview | null;
};

const formatTime = (time: string): string => new Date(time).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** When it would fire, and the prompt it would send (from the last matching signal, for an event trigger). */
export const TriggerPreviewBox: FC<TriggerPreviewBoxProps> = ({ preview }) => {
  if (preview === null) return null;

  return (
    <div className={previewBox} aria-label="Preview">
      <strong>{preview.description}</strong>
      {preview.problem === null ? null : <span className={problemText}>{preview.problem}</span>}
      {preview.nextFireTimes.length === 0 ? null : <span className={previewLabel}>Next: {preview.nextFireTimes.map(formatTime).join(" · ")}</span>}
      <span className={previewLabel}>Prompt</span>
      <pre className={previewPrompt}>{preview.prompt.length === 0 ? "(empty)" : preview.prompt}</pre>
    </div>
  );
};

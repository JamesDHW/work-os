import type { ChangeEvent, FC, ReactNode } from "react";

import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { composer, composerBar, composerInput, composerInterim, composerSlot } from "./Composer.css.ts";
import { useComposer } from "./Composer.hook.ts";

export type ComposerProps = {
  readonly label: string;
  readonly value: string;
  readonly placeholder: string;
  readonly onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly onSubmit: () => void;
  readonly isBusy: boolean;
  readonly submitLabel: string;
  /** Attachments, later. */
  readonly leftSlot?: ReactNode;
  /** Pickers (model, effort) and extra actions, before the send button. */
  readonly rightSlot?: ReactNode;
  /** Dictation in progress (D78), shown in grey under the message until it is final. */
  readonly interimText?: string | null;
};

/** A chat composer pinned to the bottom of its column. */
export const Composer: FC<ComposerProps> = ({ label, value, placeholder, onChange, onSubmit, isBusy, submitLabel, leftSlot, rightSlot, interimText }) => {
  const canSubmit = !isBusy && value.trim().length > 0;
  const model = useComposer(value, canSubmit, onSubmit);

  return (
    <div className={composer}>
      <textarea className={composerInput} aria-label={label} value={value} placeholder={placeholder} rows={model.rows} onChange={onChange} onKeyDown={model.handleKeyDown} />
      <InterimText text={interimText ?? null} />
      <div className={composerBar}>
        <div className={composerSlot}>{leftSlot}</div>
        <div className={composerSlot}>
          {rightSlot}
          <Button tone="primary" size="small" disabled={!canSubmit} isBusy={isBusy} onClick={onSubmit} aria-label={submitLabel}>
            {isBusy ? null : <Icon name="send" size="small" />}
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

type InterimTextProps = {
  readonly text: string | null;
};

const InterimText: FC<InterimTextProps> = ({ text }) => {
  if (text === null) return null;

  return (
    <p className={composerInterim} aria-live="polite" aria-label="Heard so far">
      {text.length === 0 ? "Listening…" : text}
    </p>
  );
};

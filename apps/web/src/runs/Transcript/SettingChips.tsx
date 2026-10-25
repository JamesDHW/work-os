import type { FC } from "react";

import { Chip } from "#web/ui/Chip/Chip.tsx";
import { settingChips } from "./Transcript.css.ts";
import { SETTING_SEPARATOR } from "./transcript.constants.ts";

export type SettingChipsProps = {
  /** "Model: … · Effort: …", as the server describes a composer change (D78). */
  readonly text: string;
};

/** A change of model or effort in the composer, where it happened in the conversation. */
export const SettingChips: FC<SettingChipsProps> = ({ text }) => (
  <span className={settingChips} role="note" aria-label="Settings changed">
    {text.split(SETTING_SEPARATOR).map((part) => (
      <Chip key={part} isMono>
        {part}
      </Chip>
    ))}
  </span>
);

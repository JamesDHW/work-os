import type { KeyboardEvent } from "react";

import { COMPOSER_MAX_ROWS } from "./Composer.constants.ts";

export type ComposerModel = {
  readonly rows: number;
  readonly handleKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

// Enter sends, Shift+Enter adds a line; the box grows with its text up to a few lines, then scrolls.
export const useComposer = (value: string, canSubmit: boolean, onSubmit: () => void): ComposerModel => {
  const rows = Math.min(COMPOSER_MAX_ROWS, Math.max(1, value.split("\n").length));

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    const isSendKey = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
    if (!isSendKey) return;

    event.preventDefault();
    if (canSubmit) {
      onSubmit();
    }
  };

  return { rows, handleKeyDown };
};

import { useState, type KeyboardEvent } from "react";

import type { PaletteItem } from "./PaletteItem.ts";

export type CommandPaletteModel = {
  readonly activeIndex: number;
  readonly handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  readonly handleCommandHover: (index: number) => () => void;
  readonly handleCommandClick: (index: number) => () => void;
};

type Highlight = { readonly query: string; readonly index: number };

// The highlighted row resets to the first one whenever the query changes.
export const useCommandPalette = (query: string, visibleCommands: readonly PaletteItem[], onSelect: (command: PaletteItem) => void): CommandPaletteModel => {
  const [highlight, setHighlight] = useState<Highlight>({ query, index: 0 });
  const rawIndex = highlight.query === query ? highlight.index : 0;
  const activeIndex = Math.min(rawIndex, Math.max(0, visibleCommands.length - 1));

  const move = (offset: number): void => {
    const count = Math.max(1, visibleCommands.length);
    setHighlight({ query, index: (activeIndex + offset + count) % count });
  };

  const selectAt = (index: number): void => {
    const command = visibleCommands[index];
    if (command !== undefined) {
      onSelect(command);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        return move(1);
      case "ArrowUp":
        event.preventDefault();
        return move(-1);
      case "Enter":
        event.preventDefault();
        return selectAt(activeIndex);
      default:
        return undefined;
    }
  };

  return {
    activeIndex,
    handleKeyDown,
    handleCommandHover: (index) => () => setHighlight({ query, index }),
    handleCommandClick: (index) => () => selectAt(index),
  };
};

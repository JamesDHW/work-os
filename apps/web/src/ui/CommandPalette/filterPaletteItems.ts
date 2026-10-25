import type { PaletteItem } from "./PaletteItem.ts";

/** Items whose label or keywords contain every word of the query, then the pinned items, so Enter picks the best match. */
export const filterPaletteItems = (items: readonly PaletteItem[], query: string): readonly PaletteItem[] => {
  const words = query.toLowerCase().split(/\s+/u).filter((word) => word.length > 0);
  const matches = (command: PaletteItem): boolean => {
    const haystack = `${command.label} ${command.keywords ?? ""} ${command.group}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  };
  return [...items.filter((command) => command.isPinned !== true && matches(command)), ...items.filter((command) => command.isPinned === true)];
};

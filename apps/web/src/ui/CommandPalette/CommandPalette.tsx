import { Content, Overlay, Portal, Root, Title } from "@radix-ui/react-dialog";
import type { ChangeEvent, FC } from "react";

import { Icon } from "../Icon/Icon.tsx";
import { useCommandPalette } from "./CommandPalette.hook.ts";
import { palette, paletteEmpty, paletteGroup, paletteHint, paletteInput, paletteItemRecipe, paletteList, paletteOverlay } from "./CommandPalette.css.ts";
import { filterPaletteItems } from "./filterPaletteItems.ts";
import type { PaletteItem } from "./PaletteItem.ts";

export type CommandPaletteProps = {
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
  readonly query: string;
  readonly onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly items: readonly PaletteItem[];
  readonly onSelect: (command: PaletteItem) => void;
};

export const CommandPalette: FC<CommandPaletteProps> = ({ isOpen, onOpenChange, query, onQueryChange, items, onSelect }) => {
  const visibleItems = filterPaletteItems(items, query);
  const model = useCommandPalette(query, visibleItems, onSelect);

  return (
    <Root open={isOpen} onOpenChange={onOpenChange}>
      <Portal>
        <Overlay className={paletteOverlay} />
        <Content className={palette} aria-describedby={undefined}>
          <Title className={paletteGroup}>Command palette</Title>
          <input className={paletteInput} value={query} onChange={onQueryChange} onKeyDown={model.handleKeyDown} placeholder="Go to, start a run, open a standard, or ask the Home agent…" aria-label="Command" />
          {visibleItems.length === 0 ? <div className={paletteEmpty}>Nothing matches.</div> : null}
          <ul className={paletteList} role="listbox" aria-label="Commands">
            {visibleItems.map((command, index) => (
              <li key={command.id} role="option" aria-selected={index === model.activeIndex}>
                <button type="button" className={paletteItemRecipe({ isActive: index === model.activeIndex })} onMouseEnter={model.handleCommandHover(index)} onClick={model.handleCommandClick(index)}>
                  <Icon name={command.icon} />
                  {command.label}
                  <span className={paletteHint}>{command.hint ?? command.group}</span>
                </button>
              </li>
            ))}
          </ul>
        </Content>
      </Portal>
    </Root>
  );
};

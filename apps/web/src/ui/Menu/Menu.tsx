import { Content, Item, Label, Portal, Root, Separator, Trigger } from "@radix-ui/react-dropdown-menu";
import type { FC, ReactNode } from "react";

import { Icon, type IconName } from "../Icon/Icon.tsx";
import { menuContent, menuItemRecipe, menuLabel, menuSeparator } from "./Menu.css.ts";

export type MenuItem = {
  readonly id: string;
  readonly label: string;
  readonly icon?: IconName;
  readonly tone?: "regular" | "danger";
  readonly onSelect: () => void;
};

export type MenuProps = {
  readonly trigger: ReactNode;
  readonly heading?: string;
  readonly items: readonly MenuItem[];
};

export const Menu: FC<MenuProps> = ({ trigger, heading, items }) => (
  <Root>
    <Trigger asChild>{trigger}</Trigger>
    <Portal>
      <Content className={menuContent} align="end" sideOffset={6}>
        {heading === undefined ? null : (
          <>
            <Label className={menuLabel}>{heading}</Label>
            <Separator className={menuSeparator} />
          </>
        )}
        {items.map((entry) => (
          <Item key={entry.id} className={menuItemRecipe({ tone: entry.tone ?? "regular" })} onSelect={entry.onSelect}>
            {entry.icon === undefined ? null : <Icon name={entry.icon} />}
            {entry.label}
          </Item>
        ))}
      </Content>
    </Portal>
  </Root>
);

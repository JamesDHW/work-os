import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const menuContent = style({
  minWidth: "200px",
  padding: vars.space.xs,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  boxShadow: vars.shadow.overlay,
  zIndex: 30,
});

export const menuLabel = style({ padding: `${vars.space.xs} ${vars.space.sm}`, color: vars.color.faint, fontSize: vars.fontSize.xs });

export const menuItemRecipe = recipe({
  base: {
    display: "flex",
    alignItems: "center",
    gap: vars.space.sm,
    height: vars.layout.control,
    padding: `0 ${vars.space.sm}`,
    borderRadius: vars.radius.sm,
    fontSize: vars.fontSize.sm,
    color: vars.color.text,
    cursor: "pointer",
    outline: "none",
    selectors: { "&[data-highlighted]": { background: vars.color.hover } },
  },
  variants: { tone: { regular: {}, danger: { color: vars.status.danger.text } } },
});

export const menuSeparator = style({ height: "1px", margin: `${vars.space.xs} 0`, background: vars.color.border });
